#!/usr/bin/env python3
"""
awwwards_scan.py - dependency-free static heuristic scanner for award-level web builds.

Python 3.9+, standard library only. It never executes project code, never follows
symlinks, and never writes into the scanned project unless you point --json/--md there.

Usage:
    python3 awwwards_scan.py <project_dir>
    python3 awwwards_scan.py <project_dir> --json out.json --md out.md
    python3 awwwards_scan.py <project_dir> --fail-on high

Exit codes:
    0  scan completed; no finding at or above --fail-on (default: high)
    1  scan completed; at least one finding at or above --fail-on
    2  usage / IO error (missing path, not a directory, output not writable)

Findings are heuristics with a confidence label. They are leads for a human or an
agent to verify in screenshots, runtime, and code review - not proof of a defect.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
from datetime import datetime, timezone

SCANNER_VERSION = "1.0.0"
SCHEMA_VERSION = "1.0"

SEVERITY_RANK = {"critical": 5, "high": 4, "medium": 3, "low": 2, "info": 1}
CONFIDENCE_RANK = {"high": 3, "medium": 2, "low": 1}
SEVERITY_ORDER = ["critical", "high", "medium", "low", "info"]

# ---------------------------------------------------------------------------
# Rubric dimension keys (mirrors rubric.json)
# ---------------------------------------------------------------------------
DIMENSIONS = {
    "art_direction_identity": "Art direction & identity",
    "typography": "Typography",
    "color_surface": "Color & surface",
    "layout_composition": "Layout & composition",
    "motion_choreography": "Motion & choreography",
    "scroll_storytelling": "Scroll & storytelling",
    "webgl_media_craft": "WebGL/3D & media craft",
    "interaction_ux": "Interaction & UX originality",
    "usability_accessibility": "Usability & accessibility",
    "performance": "Performance",
    "responsive_mobile": "Responsive & mobile",
    "content_copy": "Content & copy",
    "conversion_clarity": "Conversion & clarity",
}

# ---------------------------------------------------------------------------
# Detector registry: id -> metadata. severity/confidence here are defaults and
# may be overridden per finding when a measurable value changes the risk.
# ---------------------------------------------------------------------------
DETECTORS = {}


def _reg(det_id, title, dimensions, severity, confidence, fix, wcag=None, tags=None):
    DETECTORS[det_id] = {
        "title": title,
        "dimensions": dimensions,
        "severity": severity,
        "confidence": confidence,
        "fix": fix,
        "wcag": wcag or [],
        "tags": tags or [],
    }


# --- Motion & reduced motion -------------------------------------------------
_reg("reduced-motion-absent", "Motion present but no prefers-reduced-motion handling",
     ["motion_choreography", "usability_accessibility"], "high", "medium",
     "Add a reduced-motion path: CSS @media (prefers-reduced-motion: reduce) that neutralises non-essential "
     "animation/transition, and gate JS/GSAP/Lenis/Three loops with matchMedia('(prefers-reduced-motion: reduce)').",
     ["2.3.3"], ["motion", "a11y"])
_reg("reduced-motion-ineffective", "prefers-reduced-motion query exists but does not disable motion",
     ["motion_choreography"], "medium", "medium",
     "Inside the reduce query set animation/transition to none or ~0.001s/1 iteration, or branch in JS; "
     "scroll-behavior: auto alone is not sufficient.", ["2.3.3"], ["motion", "a11y"])
_reg("css-animates-layout-props", "Keyframes animate layout-triggering properties",
     ["motion_choreography", "performance"], "medium", "high",
     "Animate transform / opacity / clip-path / filter instead of width/height/top/left/margin/padding/font-size.",
     [], ["motion", "performance"])
_reg("css-transition-layout-props", "Transition includes layout-triggering properties",
     ["motion_choreography", "performance"], "low", "high",
     "Transition transform/opacity instead of layout properties (or use FLIP only where unavoidable).",
     [], ["motion", "performance"])
_reg("utility-transition-all", "transition-all / transition: all used",
     ["motion_choreography"], "low", "high",
     "Name the properties you animate (transition-colors, transition-transform, transition-opacity) "
     "to avoid unintended layout/repaint work.", [], ["motion", "generic"])
_reg("effect-raf-no-cleanup", "requestAnimationFrame loop in an effect/component without cancellation",
     ["motion_choreography", "performance"], "high", "medium",
     "Store the rAF id and call cancelAnimationFrame(id) in the returned cleanup; guard against Strict Mode "
     "double-invocation.", [], ["motion", "lifecycle"])
_reg("effect-timer-no-cleanup", "setInterval used in effect without clearInterval",
     ["motion_choreography", "performance"], "medium", "medium",
     "Return a cleanup that calls clearInterval(id).", [], ["motion", "lifecycle"])
_reg("effect-listener-no-cleanup", "Global listener/observer in effect without teardown",
     ["motion_choreography", "performance"], "medium", "medium",
     "Return a cleanup that calls removeEventListener / disconnect() / destroy() for every listener or observer.",
     [], ["motion", "lifecycle"])
_reg("gsap-no-context-cleanup", "GSAP / ScrollTrigger created in React without context cleanup",
     ["scroll_storytelling", "motion_choreography"], "high", "high",
     "Use useGSAP() from @gsap/react or wrap in gsap.context() and call ctx.revert() in the effect cleanup. "
     "Use contextSafe() for animations created in handlers.", [], ["motion", "scroll", "lifecycle"])
_reg("gsap-ticker-no-remove", "gsap.ticker.add callback never removed",
     ["motion_choreography"], "medium", "medium",
     "Keep the callback reference and call gsap.ticker.remove(fn) in cleanup.", [], ["motion", "lifecycle"])
_reg("lenis-duplicate-raf", "Lenis advanced by two frame loops (autoRaf + manual raf)",
     ["scroll_storytelling", "performance"], "high", "high",
     "Pick one driver: pass autoRaf: false whenever you call lenis.raf() from requestAnimationFrame, "
     "gsap.ticker, or Motion's frame loop.", [], ["scroll", "performance"])
_reg("lenis-raf-no-cleanup", "Lenis raf loop has no cancelAnimationFrame / ticker removal",
     ["scroll_storytelling", "performance"], "high", "medium",
     "Save the rAF id and cancel it (or remove the gsap.ticker callback) in cleanup, and call lenis.destroy().",
     [], ["scroll", "lifecycle"])
_reg("lenis-no-destroy", "Lenis instance created in an effect without destroy()",
     ["scroll_storytelling"], "medium", "medium",
     "Call lenis.destroy() in the effect cleanup (ReactLenis handles this for its own instance).",
     [], ["scroll", "lifecycle"])
_reg("lenis-multiple-instances", "Multiple Lenis instances created in the project",
     ["scroll_storytelling", "performance"], "medium", "low",
     "Instantiate smooth scroll once at the app root; use context/hooks elsewhere.",
     [], ["scroll"])
_reg("scroll-jacking-wheel-preventdefault", "Wheel/touchmove handler may hijack native scrolling",
     ["scroll_storytelling", "usability_accessibility"], "medium", "medium",
     "Prefer CSS scroll-driven animation or virtualise only when essential; never block native scroll. "
     "If a handler must call preventDefault, keep it passive: false only where required and offer reduced motion.",
     [], ["scroll", "ux"])
_reg("scroll-snap-mandatory-root", "Mandatory scroll-snap on the root scroll container",
     ["scroll_storytelling", "usability_accessibility"], "low", "medium",
     "Use proximity snapping or snap within sections; mandatory snap on html/body can trap keyboard/trackpad users.",
     [], ["scroll", "ux"])
_reg("scroll-listener-not-passive", "Scroll listener registered without passive: true",
     ["performance"], "low", "low",
     "Pass { passive: true } when the listener does not call preventDefault; prefer IntersectionObserver / ScrollTimeline.",
     [], ["performance"])
_reg("raf-layout-thrash", "Layout reads and style writes mixed around a rAF loop",
     ["performance"], "low", "low",
     "Batch reads before writes, cache measurements, avoid getBoundingClientRect/getComputedStyle per frame.",
     [], ["performance"])
_reg("will-change-overuse", "will-change used on many elements",
     ["performance"], "low", "medium",
     "Keep will-change for elements that actually animate now; add/remove it dynamically instead of permanently.",
     [], ["performance"])
_reg("motion-no-pause-control", "Infinite/auto-playing motion without a visible pause mechanism",
     ["usability_accessibility"], "low", "low",
     "For auto-starting motion lasting >5s (or looping video/backgrounds/marquees) provide a keyboard-reachable "
     "pause/stop/hide control (WCAG 2.2.2).", ["2.2.2"], ["motion", "a11y"])
_reg("obsolete-motion-elements", "<marquee>/<blink> markup present",
     ["usability_accessibility", "motion_choreography"], "medium", "high",
     "Replace marquee/blink with CSS transforms gated by prefers-reduced-motion and a pause control.",
     ["2.2.2"], ["motion", "a11y"])

# --- WebGL / 3D --------------------------------------------------------------
_reg("webgl-no-dpr-clamp", "WebGL/canvas pixel ratio is unbounded",
     ["webgl_media_craft", "performance"], "medium", "high",
     "Clamp device pixel ratio, e.g. renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)) "
     "or <Canvas dpr={[1, 2]}>; cap canvas backing size and reduce on low-end devices.",
     [], ["webgl", "performance"])
_reg("webgl-no-context-null-check", "getContext('webgl') result used without a null check",
     ["webgl_media_craft", "usability_accessibility"], "medium", "medium",
     "Check the returned context for null/undefined (or wrap creation in try/catch) and render a static fallback.",
     [], ["webgl", "robustness"])
_reg("webgl-no-pause-offscreen", "No offscreen/visibility pause for WebGL or heavy canvas loop",
     ["webgl_media_craft", "performance"], "medium", "low",
     "Pause the render loop when the canvas is offscreen (IntersectionObserver) or the tab is hidden "
     "(visibilitychange / document.hidden).", [], ["webgl", "performance"])
_reg("webgl-no-fallback", "Canvas/WebGL experience has no context-loss or no-WebGL fallback",
     ["webgl_media_craft", "usability_accessibility"], "medium", "medium",
     "Add a webglcontextlost/restored handler, a try/catch around renderer creation, and a static image/poster "
     "or reduced-motion fallback for unsupported or slow devices.", [], ["webgl", "robustness"])
_reg("webgl-no-context-loss-handler", "WebGL context is never handled when lost (webglcontextlost)",
     ["webgl_media_craft", "usability_accessibility"], "medium", "medium",
     "Listen for `webglcontextlost` on the canvas (e.preventDefault(); pause the loop) and `webglcontextrestored` "
     "(rebuild buffers/textures), or use R3F/three context-loss hooks plus an error boundary/poster fallback. "
     "GPU resets, tab switches and mobile backgrounding can lose the context.", [], ["webgl", "robustness"])
_reg("heavy-3d-lib-eager-import", "Heavy 3D/animation library imported statically",
     ["performance", "webgl_media_craft"], "medium", "medium",
     "Lazy-load with next/dynamic or import() behind a loading fallback; mount the experience only when visible "
     "or when reduced motion is off.", [], ["webgl", "performance"])

# --- Images & video ----------------------------------------------------------
_reg("img-missing-alt", "<img> without an alt attribute",
     ["usability_accessibility"], "medium", "high",
     "Add meaningful alt text, or alt=\"\" for purely decorative images.", ["1.1.1"], ["a11y", "media"])
_reg("img-missing-dimensions", "Raw <img> without width/height or reserved aspect ratio",
     ["performance", "layout_composition"], "medium", "high",
     "Set intrinsic width and height attributes (with height:auto in CSS) or a CSS aspect-ratio to prevent CLS.",
     [], ["media", "cls"])
_reg("img-missing-lazy", "Raw <img> without loading=\"lazy\" on non-priority images",
     ["performance"], "low", "low",
     "Add loading=\"lazy\" + decoding=\"async\" to below-the-fold images; keep the LCP image eager with "
     "fetchpriority=\"high\".", [], ["media", "performance"])
_reg("img-missing-decoding", "Raw <img> without decoding=\"async\"",
     ["performance"], "info", "low",
     "Add decoding=\"async\" to offscreen images to keep the main thread free during decode.", [], ["media"])
_reg("next-image-missing-sizes", "next/image with fill (or responsive layout) but no sizes",
     ["performance", "responsive_mobile"], "medium", "high",
     "Add sizes matching the rendered width per breakpoint, e.g. sizes=\"(max-width: 768px) 100vw, 50vw\"; "
     "without it the browser assumes 100vw and downloads oversized files.", [], ["media", "performance"])
_reg("next-image-priority-overuse", "More than one next/image marked priority/preload in the same file",
     ["performance"], "medium", "high",
     "Preload only the single LCP image. Multiple priority images compete for bandwidth; lazy-load the rest.",
     [], ["media", "performance"])
_reg("next-image-priority-deprecated", "next/image priority prop used on Next.js 16+",
     ["performance"], "low", "high",
     "Next.js 16 deprecates priority: use loading=\"eager\" + fetchPriority=\"high\", or preload for a single known "
     "LCP image (not with loading/fetchPriority).", [], ["media", "performance"])
_reg("video-autoplay-not-muted", "<video autoplay> without muted",
     ["usability_accessibility", "performance"], "medium", "high",
     "Autoplaying video must be muted (and usually loop + playsinline) or playback is blocked / unexpected sound plays.",
     ["1.4.2"], ["media"])
_reg("video-autoplay-no-playsinline", "<video autoplay> without playsinline",
     ["responsive_mobile", "usability_accessibility"], "medium", "high",
     "Add playsinline so iOS does not take over the screen with a fullscreen player.", [], ["media", "mobile"])
_reg("video-no-poster", "Video without poster image",
     ["webgl_media_craft", "performance"], "low", "medium",
     "Add a poster (compressed AVIF/WebP/JPEG) matching the video's aspect ratio; use preload=\"metadata\" or none.",
     [], ["media"])
_reg("video-missing-dimensions", "<video> without width/height or aspect-ratio",
     ["performance", "layout_composition"], "low", "medium",
     "Set integer width/height attributes or aspect-ratio so the player reserves space before metadata loads.",
     [], ["media", "cls"])
_reg("video-preload-auto", "Video uses preload=\"auto\"",
     ["performance"], "low", "medium",
     "Use preload=\"metadata\" (or none for click-to-play) unless the video is certain to be watched; see web.dev video performance.",
     [], ["media", "performance"])

# --- Cursor ------------------------------------------------------------------
_reg("custom-cursor-no-touch-fallback", "Custom cursor / cursor:none without hover/pointer guard",
     ["interaction_ux", "responsive_mobile"], "medium", "medium",
     "Wrap cursor: none and custom cursor layers in @media (hover: hover) and (pointer: fine); disable for "
     "prefers-reduced-motion and touch, and never hide the native cursor on coarse pointers.", [], ["cursor", "ux", "mobile"])

# --- Fonts -------------------------------------------------------------------
_reg("font-no-display-swap", "@font-face without font-display (or with block/auto)",
     ["typography", "performance"], "medium", "high",
     "Add font-display: swap (or optional) and a metric-matched fallback to avoid invisible text during font load.",
     [], ["typography", "performance"])
_reg("font-not-preloaded", "Self-hosted web fonts not preloaded",
     ["typography", "performance"], "low", "medium",
     "Add <link rel=\"preload\" href=\"/fonts/x.woff2\" as=\"font\" type=\"font/woff2\" crossorigin> for the "
     "hero/display font only (or use next/font).", [], ["typography", "performance"])
_reg("font-google-no-preconnect", "Google Fonts link without preconnect",
     ["performance"], "low", "low",
     "Add <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin> or self-host the font.",
     [], ["typography", "performance"])
_reg("font-legacy-format", "Web font sources use legacy formats only",
     ["performance"], "low", "medium",
     "Serve woff2 first (woff as fallback only); subset the font and drop unused weights.", [], ["typography"])
_reg("generic-default-fonts", "Only default/stock system fonts or Inter detected",
     ["typography", "art_direction_identity"], "low", "medium",
     "Not a defect. If the brand should feel authored, commission or choose a distinctive display/body pairing and "
     "build a type scale; otherwise ensure the stock stack is an intentional choice.", [], ["typography", "generic"])

# --- Color & surface ---------------------------------------------------------
_reg("heavy-backdrop-blur", "Large backdrop-filter/filter blur radius",
     ["performance", "color_surface"], "medium", "high",
     "Reduce blur radius (<= ~12-16px) and limit blurred area; avoid animating the blur radius; "
     "provide a solid/translucent fallback and respect prefers-reduced-transparency.", [], ["performance", "surface"])
_reg("many-backdrop-filters", "Many backdrop-filter layers in the project",
     ["performance", "color_surface"], "low", "medium",
     "Each backdrop-filter forces expensive readback/compositing. Keep it to fixed nav/modals rather than cards in lists.",
     [], ["performance", "surface"])
_reg("z-index-abuse", "Very large or very numerous z-index values",
     ["layout_composition"], "low", "high",
     "Use a small documented z-index scale (e.g. 0-50) or CSS variables/tokens instead of 999/9999.", [], ["css"])
_reg("inline-hex-colors", "Hard-coded hex colours with few or no design tokens",
     ["color_surface", "art_direction_identity"], "low", "medium",
     "Define a small palette as CSS custom properties / theme tokens and reference them; keep ad-hoc hex values out of components.",
     [], ["color", "tokens"])
_reg("unused-css-vars", "Many defined CSS custom properties are never referenced",
     ["color_surface"], "low", "medium",
     "Delete dead custom properties or wire them into components; unused tokens usually signal a half-adopted system.",
     [], ["color", "tokens"])
_reg("default-blue-palette", "Default framework blue palette (#3b82f6/#2563eb, blue-500/600) used repeatedly",
     ["color_surface", "art_direction_identity"], "low", "medium",
     "If the blue is not the brand colour, replace default Tailwind blue utilities with purpose-chosen brand tokens.",
     [], ["color", "generic"])
_reg("generic-gradient-combos", "Repeated default gradient utility combos",
     ["color_surface", "art_direction_identity"], "low", "medium",
     "Generic purple/blue gradient washes read as template output. Use a gradient only where it carries art direction.",
     [], ["color", "generic"])
_reg("utility-hover-scale", "Repeated hover:scale-105/110 micro-interaction",
     ["interaction_ux", "art_direction_identity"], "low", "high",
     "Consider an interaction that belongs to the brand (reveal, mask, typography shift) instead of the default card-zoom hover.",
     [], ["motion", "generic"])
_reg("utility-animate-default", "Default animate-pulse/bounce/ping used",
     ["motion_choreography", "art_direction_identity"], "low", "high",
     "Replace stock Tailwind animation utilities with choreographed motion or a bespoke loading state.",
     [], ["motion", "generic"])
_reg("emoji-as-icons", "Emoji used as UI icons",
     ["art_direction_identity"], "low", "medium",
     "Use a coherent icon set or custom marks drawn for the brand; emoji render differently per OS and read as placeholder.",
     [], ["generic", "icons"])

# --- Layout & semantics ------------------------------------------------------
_reg("root-overflow-hidden", "overflow:hidden on html/body",
     ["layout_composition"], "medium", "medium",
     "Avoid overflow:hidden on html/body: it breaks position:sticky, scroll restoration and keyboard scrolling "
     "on some browsers. Use overflow-x: clip on a wrapper instead.", [], ["css", "layout"])
_reg("missing-main-landmark", "No <main> landmark found in page templates",
     ["usability_accessibility", "layout_composition"], "medium", "medium",
     "Wrap primary content in <main> (once per page) and use header/nav/footer landmarks so keyboard and "
     "screen-reader users can skip chrome.", ["1.3.1", "2.4.1"], ["a11y", "semantics"])
_reg("html-missing-lang", "<html> element without lang attribute",
     ["usability_accessibility"], "medium", "high",
     "Set <html lang=\"...\"> (and lang on foreign-language passages).", ["3.1.1"], ["a11y", "semantics"])
_reg("heading-order-skip", "Heading levels skip (e.g. h1 -> h3) or multiple h1",
     ["usability_accessibility", "layout_composition"], "low", "medium",
     "Use one h1 per page and descend heading levels without gaps; style with classes, not heading tags.",
     ["1.3.1"], ["a11y", "semantics"])
_reg("input-without-label", "Form control without label, aria-label, or aria-labelledby",
     ["usability_accessibility"], "high", "high",
     "Associate a visible <label for> (or wrap the control), or add aria-label/aria-labelledby. "
     "Placeholder text alone is not a label.", ["1.3.1", "3.3.2", "4.1.2"], ["a11y", "forms"])
_reg("icon-button-no-accessible-name", "Icon-only button/link with no accessible name",
     ["usability_accessibility"], "high", "high",
     "Add aria-label (or aria-labelledby / visually hidden text) to icon-only controls; mark the icon aria-hidden=\"true\".",
     ["4.1.2"], ["a11y"])
_reg("outline-removed-no-focus-style", "Focus outline removed with no focus-visible replacement",
     ["usability_accessibility"], "medium", "high",
     "Never remove outlines without a replacement. Add a high-contrast :focus-visible style (>= 2px, 3:1 contrast) "
     "and check it is not hidden by sticky headers (WCAG 2.4.7, 2.4.11).", ["2.4.7", "2.4.11"], ["a11y", "focus"])
_reg("outline-removed-verify-focus", "Focus outline removed somewhere while other focus styles exist",
     ["usability_accessibility"], "low", "low",
     "Verify each outline:none/focus:outline-none occurrence has a visible :focus-visible style on the same control.",
     ["2.4.7"], ["a11y", "focus"])
_reg("touch-target-too-small", "Interactive target styled below 24px",
     ["usability_accessibility", "responsive_mobile"], "medium", "low",
     "Make pointer targets at least 24x24 CSS px (WCAG 2.5.8 AA; 44x44 is the enhanced/AAA target) or ensure "
     "a 24px spacing circle does not overlap other targets.", ["2.5.8"], ["a11y", "mobile"])
_reg("user-select-none-global", "user-select:none applied to *, html or body",
     ["usability_accessibility"], "low", "high",
     "Do not disable selection globally; users need to copy text and addresses. Scope it to decorative controls only.",
     [], ["a11y", "css"])
_reg("viewport-height-100vh-no-dvh", "100vh / h-screen used with no dvh/svh handling anywhere",
     ["responsive_mobile", "layout_composition"], "low", "medium",
     "Use 100dvh/svh (Tailwind h-dvh/min-h-dvh) or keep 100vh with a 100dvh fallback after it to avoid mobile "
     "browser-chrome jumps.", [], ["mobile", "css"])
_reg("viewport-meta-missing", "HTML document without a viewport meta tag",
     ["responsive_mobile"], "low", "high",
     "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">.", [], ["mobile", "seo"])
_reg("zoom-disabled-meta", "Viewport meta prevents zoom (user-scalable=no / maximum-scale=1)",
     ["usability_accessibility", "responsive_mobile"], "medium", "high",
     "Allow pinch zoom: remove user-scalable=no and maximum-scale=1 (WCAG 1.4.4).", ["1.4.4"], ["a11y", "mobile"])
_reg("positive-tabindex", "Positive tabindex on interactive element",
     ["usability_accessibility"], "low", "high",
     "Use tabindex=\"0\" (or native controls) in DOM order; positive values scramble focus order (WCAG 2.4.3).",
     ["2.4.3"], ["a11y"])

# --- Content -----------------------------------------------------------------
_reg("lorem-ipsum-copy", "Lorem ipsum placeholder text in shipped markup/content",
     ["content_copy"], "medium", "high",
     "Replace lorem ipsum with final copy. Awwwards Content criterion (10%) penalises placeholder text; "
     "Content and Creativity both collapse when copy is fake.", ["1.4.5"], ["content"])
_reg("placeholder-copy", "Generic placeholder copy or sample identities",
     ["content_copy", "conversion_clarity"], "low", "medium",
     "Replace placeholder names/taglines with specific, audience-aware copy and real proof.", [], ["content"])
_reg("stale-copyright-year", "Copyright year looks stale",
     ["content_copy"], "low", "medium",
     "Render the current year dynamically or update the footer copyright.", [], ["content"])


# ---------------------------------------------------------------------------
# File collection
# ---------------------------------------------------------------------------
SKIP_DIRS = {
    "node_modules", ".next", ".nuxt", ".svelte-kit", ".output", ".vercel", ".netlify",
    "dist", "build", "out", "coverage", "vendor", "bower_components", "storybook-static",
    ".git", ".hg", ".svn", ".turbo", ".cache", ".parcel-cache", ".astro", ".docusaurus",
    "__pycache__", ".venv", "venv", ".idea", ".vscode", ".pytest_cache", "tmp", ".tmp",
    "raw",
}
SKIP_FILENAMES = {
    "package-lock.json", "yarn.lock", "pnpm-lock.yaml", "bun.lockb", "composer.lock",
    "poetry.lock", "Cargo.lock", "Gemfile.lock",
}
CSS_EXTS = {".css", ".scss", ".sass", ".less"}
JSX_EXTS = {".jsx", ".tsx", ".vue", ".svelte", ".astro"}
JS_EXTS = {".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".mts", ".cts", ".vue", ".svelte", ".astro"}
HTML_EXTS = {".html", ".htm"}
MARKUP_EXTS = HTML_EXTS | {".jsx", ".tsx", ".vue", ".svelte", ".astro", ".md", ".mdx"}
TEXT_EXTS = CSS_EXTS | JS_EXTS | HTML_EXTS | {".md", ".mdx", ".json", ".txt", ".svg", ".xml", ".webmanifest"}
BINARY_EXTS = {
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".ico", ".bmp", ".tiff",
    ".mp4", ".webm", ".mov", ".mp3", ".wav", ".ogg", ".woff", ".woff2", ".ttf", ".otf", ".eot",
    ".pdf", ".zip", ".gz", ".br", ".wasm", ".glb", ".gltf", ".hdr", ".exr", ".bin",
    ".psd", ".fig", ".sketch", ".aep", ".blend", ".fbx", ".obj", ".mpc",
}
MAX_PER_DETECTOR_FILE = 6
MAX_EVIDENCE = 180


def now_iso():
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def norm_ws(s):
    return re.sub(r"\s+", " ", s).strip()


def find_span_end(text, open_idx, open_ch="{", close_ch="}"):
    """Return index of the matching close char for text[open_idx], skipping quoted strings."""
    n = len(text)
    depth = 0
    i = open_idx
    quote = None
    while i < n:
        c = text[i]
        if quote is not None:
            if c == "\\":
                i += 2
                continue
            if c == quote:
                quote = None
        else:
            if c in "\"'`":
                quote = c
            elif c == open_ch:
                depth += 1
            elif c == close_ch:
                depth -= 1
                if depth == 0:
                    return i
        i += 1
    return -1


def extract_tag(text, start):
    """Extract a JSX/HTML opening tag starting at '<'. Returns (tag_text, end_index) or ("", start)."""
    n = len(text)
    i = start + 1
    brace = 0
    quote = None
    while i < n:
        c = text[i]
        if quote is not None:
            if c == "\\" and quote != '"' and quote != "'":
                i += 2
                continue
            if c == quote:
                quote = None
        else:
            if c in "\"'`":
                quote = c
            elif c == "{":
                brace += 1
            elif c == "}":
                if brace > 0:
                    brace -= 1
            elif c == ">" and brace == 0:
                return text[start:i + 1], i + 1
            elif c == "<" and i > start + 1 and brace == 0:
                return "", start
        i += 1
    return "", start


def strip_css_comments(css):
    def repl(m):
        return re.sub(r"[^\n]", " ", m.group(0))
    return re.sub(r"/\*.*?\*/", repl, css, flags=re.S)


def css_blocks(css):
    """Yield (selector, body, selector_start, body_start) for innermost CSS blocks."""
    for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css):
        sel = m.group(1).strip()
        # trim anything before a closing brace / semicolon (leftover of @media prelude)
        sel = sel.split("}")[-1].split(";")[-1].strip()
        if not sel:
            continue
        yield sel, m.group(2), m.start(1), m.start(2)


def css_decls(body):
    """Yield (prop, value, offset_in_body) for declarations in a block body."""
    for m in re.finditer(r"([-a-zA-Z]+)\s*:\s*([^;{}]+?)(?=;|$)", body):
        yield m.group(1).strip().lower(), m.group(2).strip(), m.start()


def mask_css_root(css):
    """Blank out :root / [data-theme] / @theme blocks (used when counting ad-hoc hex colours)."""
    out = list(css)
    for m in re.finditer(r"(:root|\[data-theme[^\]]*\]|@theme)\s*\{", css):
        open_idx = m.end() - 1
        end = find_span_end(css, open_idx, "{", "}")
        if end > 0:
            for i in range(open_idx, end + 1):
                if out[i] != "\n":
                    out[i] = " "
    return "".join(out)


class Finding(dict):
    pass


class Scanner:
    def __init__(self, root, max_file_kb=512, min_severity="info", profile="showcase"):
        self.root = os.path.abspath(root)
        self.max_bytes = max_file_kb * 1024
        self.min_severity = min_severity
        self.profile = profile
        self.files = []
        self.file_map = {}
        self.findings = []
        self._seen = set()
        self._hits = {}
        self._emitted = {}
        self._na = {}
        self.errors = []
        self.skipped = {"binary": 0, "too_large": 0, "minified": 0, "unsupported_ext": 0,
                        "unreadable": 0, "symlink": 0}
        self._cache = {}
        self.pkg = {}
        self.deps = {}
        self.next_major = 0
        self._collect()
        self.css_files = [f for f in self.files if f["ext"] in CSS_EXTS]
        self.js_files = [f for f in self.files if f["ext"] in JS_EXTS]
        self.html_files = [f for f in self.files if f["ext"] in HTML_EXTS]
        self.markup_files = [f for f in self.files if f["ext"] in MARKUP_EXTS]
        self.jsx_files = [f for f in self.files if f["ext"] in {".jsx", ".tsx", ".vue", ".svelte", ".astro"}]
        self.code_files = [f for f in self.files if f["ext"] in (CSS_EXTS | JS_EXTS | HTML_EXTS | {".md", ".mdx"})]
        self.css_joined = "\n".join(f["css"] for f in self.css_files)
        self.js_joined = "\n".join(f["text"] for f in self.js_files)
        self.markup_joined = "\n".join(f["text"] for f in self.markup_files if f["ext"] != ".md")
        self.all_text_joined = "\n".join(f["text"] for f in self.files if f["ext"] in TEXT_EXTS)
        self.tailwind_config = [f for f in self.files if re.match(r"tailwind\.config\.", os.path.basename(f["rel"]))]
        self.has_tailwind = bool(self.tailwind_config) or any(
            "tailwindcss" in k for k in self.deps) or bool(re.search(r"@tailwind\s|@import\s+[\"']tailwindcss", self.css_joined))
        self._load_pkg()

    # ------------------------------------------------------------------ collect
    def _collect(self):
        for dirpath, dirnames, filenames in os.walk(self.root, followlinks=False):
            dirnames[:] = sorted(d for d in dirnames if d not in SKIP_DIRS and not os.path.islink(os.path.join(dirpath, d)))
            for name in sorted(filenames):
                full = os.path.join(dirpath, name)
                rel = os.path.relpath(full, self.root).replace(os.sep, "/")
                ext = os.path.splitext(name)[1].lower()
                if os.path.islink(full):
                    self.skipped["symlink"] += 1
                    continue
                if name in SKIP_FILENAMES or ".min." in name or name.endswith(".d.ts"):
                    self.skipped["minified"] += 1 if ".min." in name else 0
                    continue
                if ext in BINARY_EXTS:
                    self.skipped["binary"] += 1
                    continue
                if ext not in TEXT_EXTS:
                    self.skipped["unsupported_ext"] += 1
                    continue
                if ext == ".json" and name != "package.json":
                    self.skipped["unsupported_ext"] += 1
                    continue
                try:
                    st = os.stat(full)
                    if st.st_size > self.max_bytes:
                        self.skipped["too_large"] += 1
                        continue
                    with open(full, "rb") as fh:
                        raw = fh.read(self.max_bytes + 1)
                except OSError:
                    self.skipped["unreadable"] += 1
                    continue
                if b"\x00" in raw[:4096]:
                    self.skipped["binary"] += 1
                    continue
                if len(raw) > self.max_bytes:
                    self.skipped["too_large"] += 1
                    continue
                try:
                    text = raw.decode("utf-8", errors="replace")
                except Exception:
                    self.skipped["unreadable"] += 1
                    continue
                if text.lstrip().startswith("#!") or ("<svg" in text[:400].lower() and ext == ".svg"):
                    pass
                # skip very long single-line minified/generated bundles
                lines = text.split("\n")
                if ext in (JS_EXTS | CSS_EXTS) and len(text) > 4000 and len(lines) <= 3 and max(len(l) for l in lines) > 3000:
                    self.skipped["minified"] += 1
                    continue
                rec = {
                    "rel": rel, "ext": ext, "text": text, "size": len(raw),
                    "lines": lines,
                    "css": strip_css_comments(text) if ext in CSS_EXTS else "",
                }
                self.files.append(rec)
                self.file_map[rel] = rec

    def _load_pkg(self):
        rec = self.file_map.get("package.json")
        if not rec:
            return
        try:
            self.pkg = json.loads(rec["text"])
        except Exception as e:
            self.errors.append("package.json parse error: %s" % e)
            return
        for key in ("dependencies", "devDependencies", "peerDependencies"):
            val = self.pkg.get(key)
            if isinstance(val, dict):
                self.deps.update(val)
        nxt = self.deps.get("next", "")
        m = re.search(r"(\d+)", str(nxt))
        if m:
            self.next_major = int(m.group(1))

    # ------------------------------------------------------------------- helpers
    def line_of(self, rec, pos):
        return rec["text"].count("\n", 0, pos) + 1

    def line_evidence(self, rec, pos, width=100):
        ln = self.line_of(rec, pos)
        s = rec["lines"][ln - 1] if 0 < ln <= len(rec["lines"]) else ""
        s = norm_ws(s)
        if len(s) > MAX_EVIDENCE:
            s = s[:MAX_EVIDENCE - 1] + "…"
        return ln, s

    def webgl_anchor(self, rec):
        """Best source position to show for a WebGL finding: canvas/context/renderer before library import."""
        text = rec["text"]
        for pat in (r"<canvas\b", r"getContext\s*\(\s*['\"](?:webgl2?|experimental-webgl)", r"WebGLRenderer\s*\(",
                    r"<Canvas\b", r"from\s+['\"](?:three|@react-three|ogl|pixi\.js|@babylonjs)", r"getContext\s*\("):
            m = re.search(pat, text)
            if m:
                return m.start()
        return 0

    def add(self, det_id, rec=None, pos=None, line=None, evidence="", message=None,
            severity=None, confidence=None, extra=None):
        meta = DETECTORS[det_id]
        sev = severity or meta["severity"]
        conf = confidence or meta["confidence"]
        self._hits[det_id] = self._hits.get(det_id, 0) + 1
        rel = rec["rel"] if rec is not None else None
        if rec is not None and pos is not None:
            ln = self.line_of(rec, pos)
            if not evidence:
                _, evidence = self.line_evidence(rec, pos)
        else:
            ln = line
        if rec is not None and pos is not None and not evidence:
            evidence = norm_ws(rec["lines"][ln - 1])[:MAX_EVIDENCE]
        if rec is not None and pos is not None and len(evidence) > MAX_EVIDENCE:
            # prefer the actual line for readability
            _, line_txt = self.line_evidence(rec, pos)
            if evidence in line_txt or line_txt in evidence or len(evidence) > MAX_EVIDENCE:
                evidence = line_txt
        if rec is None and len(evidence) > MAX_EVIDENCE:
            evidence = evidence[:MAX_EVIDENCE - 1] + "…"
        evidence = norm_ws(evidence)[:MAX_EVIDENCE]
        key = (det_id, rel, ln, evidence[:70])
        if key in self._seen:
            return
        emit_key = (det_id, rel)
        if self._emitted.get(emit_key, 0) >= MAX_PER_DETECTOR_FILE:
            self._seen.add(key)
            return
        self._seen.add(key)
        self._emitted[emit_key] = self._emitted.get(emit_key, 0) + 1
        fp_src = "%s|%s|%s" % (det_id, rel or "", norm_ws(evidence).lower()[:90])
        finding = Finding({
            "detector": det_id,
            "title": meta["title"],
            "severity": sev,
            "confidence": conf,
            "dimensions": list(meta["dimensions"]),
            "file": rel,
            "line": ln,
            "evidence": evidence,
            "message": message or meta["title"],
            "fix": meta["fix"],
            "wcag": list(meta["wcag"]),
            "tags": list(meta["tags"]),
            "fingerprint": hashlib.sha1(fp_src.encode("utf-8")).hexdigest()[:12],
        })
        if extra:
            finding.update(extra)
        self.findings.append(finding)

    def compile(self, pattern, flags=0):
        key = (pattern, flags)
        if key not in self._cache:
            self._cache[key] = re.compile(pattern, flags)
        return self._cache[key]

    def css_parsed(self, rec):
        key = ("css_blocks", rec["rel"])
        if key not in self._cache:
            self._cache[key] = list(css_blocks(rec["css"]))
        return self._cache[key]

    def media_spans(self, css, guard_pattern):
        """Spans of @media blocks whose prelude matches guard_pattern."""
        spans = []
        for m in re.finditer(r"@media[^{]*\{", css):
            if re.search(guard_pattern, m.group(0), re.I):
                open_idx = m.end() - 1
                end = find_span_end(css, open_idx, "{", "}")
                if end > 0:
                    spans.append((open_idx, end))
        return spans

    def in_spans(self, spans, pos):
        return any(a <= pos <= b for a, b in spans)

    def markup_text(self, rec):
        return rec["text"]

    def find_effect_bodies(self, text):
        """Yield (name, start, end, body) for useEffect/useLayoutEffect callbacks."""
        for m in re.finditer(r"\b(useEffect|useLayoutEffect|useGSAP)\s*\(", text):
            open_idx = m.end() - 1
            close_idx = find_span_end(text, open_idx, "(", ")")
            if close_idx > 0:
                # callback is the first argument; use the whole call text as body
                yield m.group(1), m.start(), close_idx + 1, text[m.start():close_idx + 1]

    # ================================================================== CHECKS
    def check_reduced_motion(self):
        libs = []
        for lib in ("gsap", "framer-motion", "motion", "lenis", "@studio-freight/lenis", "three",
                    "@react-three/fiber", "@react-three/drei", "animejs", "lottie-react", "locomotive-scroll",
                    "@babylonjs/core", "pixi.js", "ogl", "swiper"):
            if lib in self.deps or re.search(r"from\s+['\"]%s(/[^'\"]*)?['\"]" % re.escape(lib), self.js_joined):
                libs.append(lib)
        motion_evidence = []
        motion_rec = None
        motion_pos = None
        for rec in self.css_files:
            css = rec["css"]
            m = re.search(r"@keyframes\s+[\w-]+|animation(?:-name)?\s*:\s*(?!none\b)[^;{}]+", css)
            if m:
                motion_evidence.append("CSS keyframes/animation")
                motion_rec, motion_pos = rec, m.start()
                break
            for m in re.finditer(r"transition(?:-property)?\s*:\s*([^;{}]+)", css):
                if re.search(r"\b(transform|translate|scale|rotate|all)\b", m.group(1)):
                    motion_evidence.append("CSS transform transition")
                    motion_rec, motion_pos = rec, m.start()
                    break
            if motion_rec:
                break
        if not motion_evidence:
            if re.search(r"scroll-behavior\s*:\s*smooth", self.css_joined):
                motion_evidence.append("smooth scrolling")
            m = re.search(r"\b(?:requestAnimationFrame|IntersectionObserver|gsap\.|ScrollTrigger|lenis\.|new Lenis|animate\()", self.js_joined)
            if m and (libs or "requestAnimationFrame" in self.js_joined):
                # JS-driven motion is plausible if a motion lib or rAF+style transform exists
                if libs or re.search(r"requestAnimationFrame", self.js_joined) and re.search(r"style\.(?:transform|opacity|top|left)", self.js_joined):
                    motion_evidence.append("JS animation loop")
                    for rec in self.js_files:
                        mm = re.search(r"requestAnimationFrame|gsap\.|ScrollTrigger|new Lenis|\.animate\(", rec["text"])
                        if mm:
                            motion_rec, motion_pos = rec, mm.start()
                            break
        if libs:
            motion_evidence.append("libs: " + ", ".join(sorted(libs)[:4]))
        if not motion_evidence and not re.search(r"<video[^>]*autoplay", self.markup_joined, re.I):
            self._na["reduced-motion-absent"] = "no motion signals found"
            self._na["reduced-motion-ineffective"] = "no motion signals found"
            return

        # CSS handling
        css_rm = []
        for rec in self.css_files:
            css = rec["css"]
            for m in re.finditer(r"prefers-reduced-motion", css):
                # find next '{' and its span
                brace = css.find("{", m.end())
                if brace < 0 or brace - m.end() > 120:
                    continue
                end = find_span_end(css, brace, "{", "}")
                if end < 0:
                    continue
                span = css[brace:end + 1]
                disables = bool(re.search(
                    r"animation\s*:\s*(?:none|[^;]*(?:0(?:\.0*1)?m?s|1ms))|animation-duration\s*:\s*[^;]*(?:0(?:\.0*1)?m?s|1ms)|"
                    r"animation-iteration-count\s*:\s*1|transition\s*:\s*none|transition\s*:\s*[^;]*(?:0(?:\.0*1)?m?s|1ms)|"
                    r"transition-duration\s*:\s*[^;]*(?:0(?:\.0*1)?m?s|1ms)|animation-play-state\s*:\s*paused|"
                    r"transition-property\s*:\s*none|animation-name\s*:\s*none", span, re.I))
                css_rm.append((rec, m.start(), disables))
        js_rm = re.search(r"prefers-reduced-motion|useReducedMotion|MotionConfig[^\n]{0,120}reducedMotion", self.js_joined)
        tw_rm = re.search(r"\bmotion-reduce:|\bmotion-safe:", self.markup_joined + "\n" + self.js_joined)
        if css_rm:
            works = any(x[2] for x in css_rm)
            if not works:
                rec, pos, _ = css_rm[0]
                if not js_rm and not tw_rm:
                    self.add("reduced-motion-ineffective", rec, pos,
                             message="prefers-reduced-motion is queried but no animation/transition is disabled inside it "
                                     "(motion signals: %s)." % "; ".join(motion_evidence[:4]))
                else:
                    self.add("reduced-motion-ineffective", rec, pos, severity="low", confidence="medium",
                             message="A JS reduced-motion check exists, but the CSS reduce query does not disable any CSS animation/transition; "
                                     "gate CSS motion too (motion signals: %s)." % "; ".join(motion_evidence[:4]))
            return
        if js_rm or tw_rm:
            return
        # absent
        if motion_rec is not None:
            self.add("reduced-motion-absent", motion_rec, motion_pos,
                     message="Motion signals found (%s) but no prefers-reduced-motion query / useReducedMotion / "
                             "motion-reduce variant exists in CSS or JS." % "; ".join(motion_evidence[:4]))
        else:
            ev = "motion signals: " + "; ".join(motion_evidence[:4])
            self.add("reduced-motion-absent", None, None, line=1, evidence=ev,
                     message="Motion signals found (%s) but no prefers-reduced-motion handling exists." % "; ".join(motion_evidence[:4]))

    def check_css_motion_props(self):
        layout_props = {"width", "height", "top", "left", "right", "bottom", "margin", "margin-top", "margin-left",
                        "margin-right", "margin-bottom", "padding", "padding-top", "padding-left", "padding-right",
                        "padding-bottom", "font-size", "min-width", "min-height", "max-width", "max-height"}
        keyframe_sel = re.compile(r"^(?:\d+%|from|to)(?:\s*,\s*(?:\d+%|from|to))*$", re.I)
        for rec in self.css_files:
            for sel, body, sel_start, body_start in self.css_parsed(rec):
                if keyframe_sel.match(sel.replace(" ", " ")):
                    for prop, val, off in css_decls(body):
                        base = prop
                        if base in layout_props and not re.match(r"^(0|0px|auto|none)$", val):
                            self.add("css-animates-layout-props", rec, body_start + off,
                                     message="Keyframes `%s` animate layout property `%s: %s`; this triggers layout each frame."
                                             % (sel, prop, val))
                for prop, val, off in css_decls(body):
                    if prop == "transition" or prop == "transition-property":
                        props = [p.strip() for p in val.split(",")]
                        hit = None
                        for part in props:
                            first = part.split()[0] if part.split() else ""
                            if first in layout_props:
                                hit = first
                                break
                        if hit:
                            self.add("css-transition-layout-props", rec, body_start + off,
                                     message="Transition on `%s` in `%s` animates a layout property." % (hit, sel[:60]))
                    if prop in ("transition", "transition-property") and re.search(r"\ball\b", val):
                        self.add("utility-transition-all", rec, body_start + off,
                                 message="`%s: %s` on `%s` transitions every property." % (prop, val, sel[:60]))
            # tailwind utility in markup
        for rec in self.markup_files:
            if rec["ext"] in (".md", ".mdx"):
                continue
            for m in re.finditer(r"\btransition-all\b", rec["text"]):
                self.add("utility-transition-all", rec, m.start(),
                         message="Tailwind `transition-all` used; prefer specific transition utilities.")
            for m in re.finditer(r"\bhover:scale-(?:105|110|100|125)\b", rec["text"]):
                self.add("utility-hover-scale", rec, m.start(),
                         message="Stock hover:scale utility used (%s)." % m.group(0))
            for m in re.finditer(r"\banimate-(?:pulse|bounce|ping)\b", rec["text"]):
                self.add("utility-animate-default", rec, m.start(),
                         message="Stock Tailwind animation utility `%s` used." % m.group(0))

    def check_effect_cleanup(self):
        for rec in self.js_files:
            text = rec["text"]
            if not re.search(r"\b(useEffect|useLayoutEffect|useGSAP)\b", text):
                continue
            has_caf = bool(re.search(r"cancelAnimationFrame", text))
            has_ci = bool(re.search(r"clearInterval", text))
            for name, start, end, body in self.find_effect_bodies(text):
                if name == "useGSAP":
                    continue
                has_return_cleanup = bool(re.search(r"return\s*\(\s*\)\s*=>|return\s+function\s*\(|return\s+[A-Za-z_$][\w$]*\s*;", body))
                # strip nested check: look for cleanup tokens inside the effect body
                cleanup_tokens = re.search(r"cancelAnimationFrame|clearInterval|clearTimeout|removeEventListener|\.disconnect\s*\(|\.destroy\s*\(|\.kill\s*\(|\.revert\s*\(|gsap\.ticker\.remove|cancelFrame", body)
                if re.search(r"requestAnimationFrame\s*\(", body) and not re.search(r"cancelAnimationFrame", body) and not has_caf:
                    m = re.search(r"requestAnimationFrame\s*\(", body)
                    self.add("effect-raf-no-cleanup", rec, start + m.start(),
                             message="`%s` starts a requestAnimationFrame loop and the file never calls cancelAnimationFrame." % name)
                if re.search(r"\bsetInterval\s*\(", body) and not re.search(r"clearInterval", body) and not has_ci:
                    m = re.search(r"\bsetInterval\s*\(", body)
                    self.add("effect-timer-no-cleanup", rec, start + m.start(),
                             message="`%s` calls setInterval and the effect has no clearInterval." % name)
                obs = re.search(r"new\s+(?:IntersectionObserver|ResizeObserver|MutationObserver)|addEventListener\s*\(\s*['\"](?:scroll|wheel|touchmove|mousemove|pointermove|resize|keydown|keyup|orientationchange)|window\.on(?:scroll|resize)\s*=", body)
                if obs and not cleanup_tokens and not (has_return_cleanup and re.search(r"removeEventListener|disconnect|destroy|cancel", text)):
                    self.add("effect-listener-no-cleanup", rec, start + obs.start(),
                             message="`%s` registers a global listener/observer without a visible teardown (removeEventListener/disconnect) in the effect." % name)
                elif obs and not has_return_cleanup and not re.search(r"removeEventListener|\.disconnect\s*\(|\.destroy\s*\(", body):
                    self.add("effect-listener-no-cleanup", rec, start + obs.start(),
                             message="`%s` registers a global listener/observer but returns no cleanup function." % name)

    def check_gsap(self):
        for rec in self.js_files:
            text = rec["text"]
            if not re.search(r"\bgsap\b|\bScrollTrigger\b", text):
                continue
            is_react = bool(re.search(r"\b(useEffect|useLayoutEffect|useGSAP)\s*\(", text))
            if re.search(r"\buseGSAP\s*\(", text):
                pass  # context-safe by default; handlers still need contextSafe (manual review)
            elif is_react:
                m = re.search(r"\bgsap\.(?:to|from|fromTo|timeline|set|quickSetter|matchMedia)\s*\(|ScrollTrigger\.(?:create|batch)\s*\(", text)
                if m:
                    has_ctx = "gsap.context(" in text and bool(re.search(r"\.revert\s*\(", text))
                    has_kill = bool(re.search(r"ScrollTrigger\.getAll\s*\(\s*\)", text)) and bool(re.search(r"\.kill\s*\(", text))
                    has_manual_cleanup = bool(re.search(r"return\s*\(\s*\)\s*=>|return\s+function", text)) and bool(
                        re.search(r"\.kill\s*\(|\.revert\s*\(|\.killAll\s*\(", text))
                    if not has_ctx and not has_kill and not has_manual_cleanup:
                        self.add("gsap-no-context-cleanup", rec, m.start(),
                                 message="GSAP/ScrollTrigger is created inside a React effect but there is no gsap.context() + "
                                         "ctx.revert() (or useGSAP). Strict Mode/unmount leaves tweens and triggers behind.")
            if re.search(r"gsap\.ticker\.add\s*\(", text) and not re.search(r"gsap\.ticker\.remove\s*\(", text):
                m = re.search(r"gsap\.ticker\.add\s*\(", text)
                self.add("gsap-ticker-no-remove", rec, m.start(),
                         message="gsap.ticker.add() is used but gsap.ticker.remove() never appears in the file.")

    def check_lenis(self):
        lenis_recs = [r for r in self.js_files if re.search(r"\blenis\b|ReactLenis|new\s+Lenis", r["text"], re.I)]
        if not lenis_recs:
            return
        new_count = sum(len(re.findall(r"new\s+Lenis\s*\(", r["text"])) for r in lenis_recs)
        if new_count > 1:
            rec = next(r for r in lenis_recs if "new Lenis(" in r["text"])
            m = re.search(r"new\s+Lenis\s*\(", rec["text"])
            self.add("lenis-multiple-instances", rec, m.start(),
                     message="`new Lenis()` appears %d times across the project; create one instance at the root." % new_count)
        for rec in lenis_recs:
            text = rec["text"]
            raf_uses = list(re.finditer(r"lenis(?:\?\.|\.)raf\s*\(|\.raf\s*\(\s*time", text))
            explicit_false = bool(re.search(r"autoRaf\s*[:=]\s*\{?\s*false", text))
            creates_default = bool(re.search(r"new\s+Lenis\s*\(|<ReactLenis\b", text)) and not explicit_false
            if raf_uses and creates_default:
                m = raf_uses[0]
                self.add("lenis-duplicate-raf", rec, m.start(),
                         message="Lenis is created with default autoRaf AND advanced manually via .raf(). Both loops run per frame; "
                                 "set autoRaf: false when driving Lenis yourself.")
            if raf_uses and not explicit_false and not creates_default:
                pass
            if raf_uses and explicit_false:
                has_cancel = bool(re.search(r"cancelAnimationFrame|cancelFrame|gsap\.ticker\.remove", text))
                if not has_cancel:
                    self.add("lenis-raf-no-cleanup", rec, raf_uses[0].start(),
                             message="Manual Lenis raf loop has no cancelAnimationFrame / cancelFrame / gsap.ticker.remove in this file.")
            if re.search(r"new\s+Lenis\s*\(", text) and re.search(r"\b(useEffect|useLayoutEffect|useGSAP)\s*\(", text):
                if not re.search(r"\.destroy\s*\(", text):
                    m = re.search(r"new\s+Lenis\s*\(", text)
                    self.add("lenis-no-destroy", rec, m.start(),
                             message="`new Lenis()` is created in an effect and lenis.destroy() never appears in the file.")
            # manual raf in a module-level or effect loop based on requestAnimationFrame with no cancel
            if re.search(r"requestAnimationFrame\s*\(\s*(?:raf|loop|update|tick)", text) and not re.search(r"cancelAnimationFrame", text) and not explicit_false:
                # autoRaf true + own rAF loop calling lenis.raf also duplicate if raf_uses
                if raf_uses and creates_default:
                    pass
                elif not raf_uses:
                    m = re.search(r"requestAnimationFrame\s*\(\s*(?:raf|loop|update|tick)", text)
                    self.add("lenis-raf-no-cleanup", rec, m.start(),
                             message="Custom requestAnimationFrame loop drives Lenis without cancelAnimationFrame in this file.")

    def check_webgl(self):
        lib_pat = r"(?:three|@react-three/fiber|@react-three/drei|three-stdlib|@babylonjs/core|babylonjs|pixi\.js|ogl|regl|vanta\.js|zdog)"
        three_recs = [r for r in self.js_files if re.search(r"new\s+THREE\.WebGLRenderer|WebGLRenderer\s*\(|from\s+['\"]three['\"]|from\s+['\"]@react-three/fiber['\"]|from\s+['\"]ogl['\"]|from\s+['\"]pixi\.js['\"]|from\s+['\"]@babylonjs", r["text"])]
        gl_recs = [r for r in self.js_files if re.search(r"getContext\s*\(\s*['\"](?:webgl2?|experimental-webgl)['\"]", r["text"])]
        canvas_html = [r for r in self.html_files if re.search(r"<canvas\b", r["text"], re.I)]
        webgl_recs = list({r["rel"]: r for r in (three_recs + gl_recs)}.values())
        if not webgl_recs and not canvas_html:
            self._na["webgl-no-dpr-clamp"] = "no WebGL/three usage detected"
            self._na["webgl-no-context-loss-handler"] = "no WebGL/three usage detected"
            return
        # DPR clamp / pause checks need a JS WebGL record; HTML-only <canvas> still gets fallback checks.
        dpr_seen = False
        dpr_bad = False
        for rec in webgl_recs:
            text = rec["text"]
            for m in re.finditer(r"setPixelRatio\s*\(([^)]*)\)", text):
                dpr_seen = True
                arg = m.group(1)
                if re.search(r"devicePixelRatio", arg) and not re.search(r"Math\.min|Math\.max|clamp|min\(", arg):
                    dpr_bad = True
                    self.add("webgl-no-dpr-clamp", rec, m.start(),
                             message="setPixelRatio uses unclamped devicePixelRatio (`%s`); cap at 1.5-2 for performance." % arg.strip())
            for m in re.finditer(r"dpr\s*=\s*\{?([^\n}>]+)", text):
                dpr_seen = True
                arg = m.group(1)
                if re.search(r"devicePixelRatio|window\.", arg) and not re.search(r"\[|Math\.min|clamp", arg):
                    dpr_bad = True
                    self.add("webgl-no-dpr-clamp", rec, m.start(), message="R3F Canvas dpr is unclamped (`%s`)." % arg.strip())
            for m in re.finditer(r"\.width\s*=\s*[^;\n]*devicePixelRatio|devicePixelRatio[^;\n]*\.width\s*=", text):
                line_start = text.rfind("\n", 0, m.start()) + 1
                line_end = text.find("\n", m.start())
                line = text[line_start:line_end if line_end > 0 else len(text)]
                dpr_seen = True
                if "Math.min" not in line and "clamp" not in line:
                    dpr_bad = True
                    self.add("webgl-no-dpr-clamp", rec, m.start(), message="Canvas backing-store size is scaled by devicePixelRatio without a cap.")
        if webgl_recs and not dpr_seen and not dpr_bad:
            rec = webgl_recs[0]
            self.add("webgl-no-dpr-clamp", rec, self.webgl_anchor(rec),
                     message="No DPR clamp found anywhere (no setPixelRatio / dpr / Math.min(devicePixelRatio, ...)). "
                             "Default renderer pixel ratio is 1 (blurry on HiDPI); if you scale manually, cap it.", confidence="low")

        # null context check (raw getContext)
        for rec in gl_recs:
            text = rec["text"]
            for m in re.finditer(r"(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*[\w.]*getContext\s*\(\s*['\"](?:webgl2?|experimental-webgl)['\"]\s*\)", text):
                var = re.escape(m.group(1))
                checked = re.search(r"if\s*\(\s*!\s*%s\b|if\s*\(\s*%s\s*===?\s*(?:null|undefined)|%s\s*===?\s*(?:null|undefined)|if\s*\(\s*%s\s*&&|if\s*\(\s*%s\s*\)|try\s*\{" % (var, var, var, var, var), text)
                if not checked:
                    self.add("webgl-no-context-null-check", rec, m.start(),
                             message="`%s = getContext('webgl...')` is never null-checked; getContext returns null when WebGL is unavailable." % m.group(1))

        # pause offscreen / visibility (project-wide)
        if webgl_recs and not re.search(r"IntersectionObserver|visibilitychange|document\.hidden|document\.visibilityState|Page Visibility", self.js_joined):
            rec = webgl_recs[0]
            self.add("webgl-no-pause-offscreen", rec, self.webgl_anchor(rec),
                     message="No IntersectionObserver / visibilitychange / document.hidden anywhere: the render loop and GPU work "
                             "continue when offscreen or on a background tab.", confidence="low")

        # fallback
        has_fallback = bool(re.search(r"webglcontextlost|contextlost|webglcontextrestored", self.js_joined))
        if not has_fallback:
            for rec in webgl_recs:
                if re.search(r"try\s*\{[\s\S]{0,400}(?:WebGLRenderer|getContext)", rec["text"]):
                    has_fallback = True
                    break
        if not has_fallback:
            for rec in self.html_files + self.jsx_files:
                for m in re.finditer(r"<canvas\b", rec["text"]):
                    tag, end = extract_tag(rec["text"], m.start())
                    if not tag:
                        continue
                    close = rec["text"].find("</canvas>", end)
                    inner = rec["text"][end:close] if close > 0 else ""
                    inner_text = re.sub(r"<[^>]+>", "", inner).strip()
                    if len(inner_text) > 3 or re.search(r"aria-label|role=", tag):
                        has_fallback = True
                        break
                if has_fallback:
                    break
        if not has_fallback and re.search(r"<noscript", self.markup_joined, re.I):
            has_fallback = True
        if not has_fallback:
            # prefer an actual canvas/context phrase in the markup/JS over a library import line
            anchor_rec = None
            anchor_pos = 0
            for cand in self.html_files + self.jsx_files + webgl_recs:
                mm = re.search(r"<canvas\b|getContext\s*\(\s*['\"](?:webgl2?|experimental-webgl)|WebGLRenderer\s*\(", cand["text"])
                if mm:
                    anchor_rec, anchor_pos = cand, mm.start()
                    break
            if anchor_rec is None:
                anchor_rec = webgl_recs[0] if webgl_recs else canvas_html[0]
                anchor_pos = self.webgl_anchor(anchor_rec)
            self.add("webgl-no-fallback", anchor_rec, anchor_pos,
                     message="No webglcontextlost handler, try/catch around renderer creation, or textual/fallback content for the canvas was found. "
                             "Users without WebGL or after GPU reset may see an empty block.", confidence="medium")

        # explicit context-loss handling (webglcontextlost / onContextLost / restore path)
        webgl_use_re = (r"getContext\s*\(\s*['\"](?:webgl2?|experimental-webgl)['\"]|WebGLRenderer\s*\(|"
                        r"from\s+['\"](?:three|@react-three/fiber|@react-three/drei|ogl|pixi\.js)['\"]")
        has_webgl_usage = bool(webgl_recs) or bool(re.search(webgl_use_re, self.markup_joined, re.I))
        if has_webgl_usage:
            loss_handler_re = r"webglcontextlost|webglcontextrestored|\boncontextlost\b|\bcontextlost\b|\bcontextrestored\b"
            if not re.search(loss_handler_re, self.js_joined + "\n" + self.markup_joined, re.I):
                anchor_rec, anchor_pos = None, 0
                for cand in self.html_files + self.jsx_files + webgl_recs:
                    mm = re.search(r"<canvas\b|getContext\s*\(\s*['\"](?:webgl2?|experimental-webgl)|WebGLRenderer\s*\(", cand["text"])
                    if mm:
                        anchor_rec, anchor_pos = cand, mm.start()
                        break
                if anchor_rec is None:
                    anchor_rec = webgl_recs[0] if webgl_recs else canvas_html[0]
                    anchor_pos = self.webgl_anchor(anchor_rec)
                self.add("webgl-no-context-loss-handler", anchor_rec, anchor_pos,
                         message="WebGL/Three/R3F usage found but no webglcontextlost/onContextLost handler or "
                                 "context-restore path anywhere in the project; GPU resets or backgrounding can leave a frozen/blank canvas.")
        else:
            self._na["webgl-no-context-loss-handler"] = "no WebGL context/three usage detected"

        # heavy libs imported statically
        for rec in self.js_files:
            text = rec["text"]
            for m in re.finditer(r"^[ \t]*import\s+(?!type\b)([^;'\"]*?)from\s+['\"](%s)(?:/[^'\"]*)?['\"]" % lib_pat, text, re.M):
                if len(m.group(0)) > 400:
                    continue
                mod = m.group(2)
                imp_pos = text.rfind("import", 0, m.start(2))
                if imp_pos < 0:
                    imp_pos = m.start()
                dynamic = bool(re.search(r"import\s*\(\s*['\"](?:%s)|next/dynamic|React\.lazy|loadable\s*\(" % re.escape(mod), text)) or bool(
                    re.search(r"import\s*\(\s*['\"](?:%s)|next/dynamic|React\.lazy" % re.escape(mod), self.js_joined))
                is_entry = bool(re.search(r"(^|/)(app/)?(page|layout|index|main|home|hero)\.(?:t|j)sx?$|^src/(?:main|App)\.(?:t|j)sx?$|components/(?:Hero|Landing|Home|Scene)", rec["rel"]))
                if dynamic:
                    self.add("heavy-3d-lib-eager-import", rec, imp_pos, severity="info", confidence="medium",
                             message="`%s` is imported statically here, though a dynamic import exists elsewhere in the project - verify this path is lazy too." % mod)
                else:
                    self.add("heavy-3d-lib-eager-import", rec, imp_pos,
                             severity="medium", confidence="high" if is_entry else "medium",
                             message="`%s` is imported statically%s with no dynamic import/next/dynamic for it in the project. "
                                     "This ships the whole library in the initial bundle." % (mod, " in an entry/hero module" if is_entry else ""))

    def check_images(self):
        for rec in self.markup_files + self.js_files:
            if rec["ext"] in (".md", ".mdx", ".css", ".scss", ".sass", ".less"):
                continue
            text = rec["text"]
            img_index = 0
            for m in re.finditer(r"<img\b", text):
                tag, end = extract_tag(text, m.start())
                if not tag:
                    continue
                img_index += 1
                if not re.search(r"(?<![\w-])alt\s*=", tag):
                    self.add("img-missing-alt", rec, m.start(), message="`<img>` has no alt attribute (use alt=\"\" if decorative).")
                has_w = re.search(r"(?<![\w-])width\s*=", tag)
                has_h = re.search(r"(?<![\w-])height\s*=", tag)
                has_aspect = bool(re.search(r"aspect-(?:ratio|\[|video|square|auto)|style=\{\{[^}]*aspectRatio", tag))
                if not (has_w and has_h) and not has_aspect:
                    self.add("img-missing-dimensions", rec, m.start(),
                             message="`<img>` lacks width and height (and no aspect-ratio class/style); it will shift layout as it loads (CLS).")
                has_priority = bool(re.search(r"fetchpriority\s*=\s*['\"]high|fetchPriority\s*=\s*['\"]?\{?\s*['\"]high", tag, re.I))
                if not re.search(r"loading\s*=", tag) and not has_priority:
                    self.add("img-missing-lazy", rec, m.start(), confidence="low",
                             message="`<img>` has no loading attribute. If below the fold add loading=\"lazy\"; if it is the LCP image keep it eager + fetchpriority=\"high\".")
                if not re.search(r"decoding\s*=", tag):
                    self.add("img-missing-decoding", rec, m.start(),
                             message="`<img>` has no decoding attribute; add decoding=\"async\" for offscreen images.")
            if not re.search(r"from\s+['\"]next/image['\"]|next/image", text) and not re.search(r"<Image\b", text):
                continue
            next_priority = 0
            priority_positions = []
            for m in re.finditer(r"<(?:Image|Img)\b", text):
                tag, end = extract_tag(text, m.start())
                if not tag:
                    continue
                is_fill = bool(re.search(r"\bfill(?:\s|\{true\})", tag))
                has_sizes = "sizes=" in tag
                if is_fill and not has_sizes:
                    self.add("next-image-missing-sizes", rec, m.start(),
                             message="next/image with `fill` has no `sizes`; browser assumes 100vw and downloads an oversized candidate.")
                elif not has_sizes and re.search(r"className=[\"'][^\"']*\bw-full\b", tag):
                    self.add("next-image-missing-sizes", rec, m.start(), confidence="medium",
                             message="Responsive next/image (w-full) has no `sizes`; add sizes matching the layout so the right srcset candidate is chosen.")
                if re.search(r"(?:\s|\{)priority(?:\s|=|\}|$)", tag):
                    next_priority += 1
                    priority_positions.append(m.start())
                    if re.search(r"loading\s*=\s*['\"]lazy['\"]", tag):
                        self.add("next-image-priority-overuse", rec, m.start(), confidence="high",
                                 message="next/image has `priority` together with loading=\"lazy\" (contradictory: lazy wins for LCP).")
                    if self.next_major >= 16:
                        self.add("next-image-priority-deprecated", rec, m.start(),
                                 message="`priority` is deprecated in Next.js %d; use preload or loading=\"eager\" + fetchPriority=\"high\"." % self.next_major)
                elif re.search(r"[\s{]preload(?:[\s=}]|$)", tag) and not re.search(r"loading\s*=", tag):
                    next_priority += 1
                    priority_positions.append(m.start())
            if next_priority >= 2:
                pos = priority_positions[1] if len(priority_positions) > 1 else priority_positions[0]
                self.add("next-image-priority-overuse", rec, pos,
                         message="%d next/image elements are marked priority/preload in the same file; only one LCP image should be." % next_priority)

    def check_video(self):
        for rec in self.markup_files + self.js_files:
            if rec["ext"] in (".md", ".mdx", ".css", ".scss", ".sass", ".less"):
                continue
            text = rec["text"]
            for m in re.finditer(r"<video\b", text):
                tag, end = extract_tag(text, m.start())
                if not tag:
                    continue
                autoplay = bool(re.search(r"\bautoPlay\b|\bautoplay\b", tag))
                is_jsx = rec["ext"] in JSX_EXTS
                muted = bool(re.search(r"\bmuted\b", tag))
                playsinline = bool(re.search(r"\bplaysInline\b|\bplaysinline\b", tag))
                if autoplay and not muted:
                    self.add("video-autoplay-not-muted", rec, m.start(),
                             message="`<video autoplay>` has no `muted`; browsers block unmuted autoplay and any audio would start unexpectedly." + (" In React also set muted via ref/prop correctly for SSR." if is_jsx else ""))
                if autoplay and not playsinline:
                    self.add("video-autoplay-no-playsinline", rec, m.start(),
                             message="`<video autoplay>` has no `playsInline`/`playsinline`; iOS Safari will open it fullscreen instead of playing inline.")
                if not re.search(r"\bposter\s*=", tag):
                    self.add("video-no-poster", rec, m.start(),
                             message="`<video>` has no poster image; first paint is empty/black until the first frame decodes.")
                if not (re.search(r"(?<![\w-])width\s*=", tag) and re.search(r"(?<![\w-])height\s*=", tag)) and not re.search(r"aspect-|style=\{\{[^}]*aspectRatio", tag):
                    self.add("video-missing-dimensions", rec, m.start(),
                             message="`<video>` has no width/height or aspect-ratio; reserve space to avoid CLS.")
                if re.search(r"preload\s*=\s*['\"]auto['\"]", tag):
                    self.add("video-preload-auto", rec, m.start(),
                             message="`<video preload=\"auto\">` downloads aggressively; prefer metadata/none unless playback is certain.")

    def check_cursor(self):
        css_cursor_none = []
        for rec in self.css_files:
            css = rec["css"]
            guards = self.media_spans(css, r"\(\s*(?:hover\s*:\s*hover|pointer\s*:\s*fine)\s*\)")
            for m in re.finditer(r"cursor\s*:\s*none\b", css):
                css_cursor_none.append((rec, m.start(), self.in_spans(guards, m.start())))
            for sel, body, sel_start, body_start in self.css_parsed(rec):
                if re.search(r"cursor|follower|blob", sel, re.I) and re.search(r"position\s*:\s*fixed", body):
                    guards_h = self.media_spans(css, r"\(\s*(?:hover\s*:\s*hover|pointer\s*:\s*fine)\s*\)")
                    if not guards_h or not any(a <= sel_start <= b for a, b in guards_h):
                        pass  # handled below through JS/css cursor:none or explicit custom cursor class
        js_custom = [r for r in self.js_files if re.search(r"mousemove|pointermove", r["text"]) and re.search(r"cursor|follower|pointer", r["text"], re.I) and re.search(r"style\.(?:transform|left|top)|\.animate\(|gsap\.", r["text"])]
        css_custom_class = [r for r in self.css_files if re.search(r"(?:position\s*:\s*fixed|mix-blend-mode|pointer-events\s*:\s*none)[^}]*|(?:^|[,}\s])\.(?:cursor|follower|trail)\b", r["css"], re.I) and re.search(r"cursor|follower|trail", r["css"], re.I) and re.search(r"position\s*:\s*fixed|mix-blend-mode", r["css"])]
        js_guard = bool(re.search(r"matchMedia\s*\(\s*['\"]\(\s*(?:pointer\s*:\s*fine|hover\s*:\s*hover)", self.js_joined))
        if not (css_cursor_none or js_custom or css_custom_class):
            self._na["custom-cursor-no-touch-fallback"] = "no custom cursor signal"
            return
        # If all cursor:none occurrences are inside guards and no unguarded custom layer, treat as ok
        unguarded_none = [(r, p) for (r, p, g) in css_cursor_none if not g]
        if unguarded_none:
            rec, pos = unguarded_none[0]
            if not any(self.in_spans(self.media_spans(rec["css"], r"\(\s*(?:hover\s*:\s*hover|pointer\s*:\s*fine)\s*\)"), p) for p in [pos]) and not js_guard:
                self.add("custom-cursor-no-touch-fallback", rec, pos,
                         message="`cursor: none` is applied outside any @media (hover: hover) / (pointer: fine) guard; on touch devices the native pointer disappears with no mouse to replace it.")
                return
        if js_custom and not js_guard:
            # check surrounding @media can't guard JS; require JS matchMedia or CSS-hover-gated custom layer
            rec = js_custom[0]
            m = re.search(r"mousemove|pointermove", rec["text"])
            self.add("custom-cursor-no-touch-fallback", rec, m.start() if m else 0,
                     message="JS custom cursor (mousemove/pointermove -> transform) has no matchMedia('(pointer: fine)') guard, so it runs on touch/coarse pointers too.")
        elif css_custom_class and not js_guard:
            # css-only custom cursor layer: guarded if every fixed cursor-ish rule sits in hover:hover span
            all_guarded = True
            for rec in css_custom_class:
                guards = self.media_spans(rec["css"], r"\(\s*(?:hover\s*:\s*hover|pointer\s*:\s*fine)\s*\)")
                for sel, body, s_start, b_start in self.css_parsed(rec):
                    if re.search(r"cursor|follower|trail", sel, re.I) and re.search(r"position\s*:\s*fixed|mix-blend-mode", body):
                        if not (guards and any(a <= s_start <= b for a, b in guards)):
                            all_guarded = False
                            rec_bad, pos_bad = rec, s_start
            if not all_guarded:
                self.add("custom-cursor-no-touch-fallback", rec_bad, pos_bad,
                         message="Custom cursor layer is not wrapped in @media (hover: hover) and (pointer: fine).")

    def check_fonts(self):
        any_font_face = False
        uses_next_font = bool(re.search(r"next/font(?:/local|/google)?|from\s+['\"]next/font", self.js_joined + "\n" + self.markup_joined))
        has_preload = bool(re.search(r"<link[^>]*rel\s*=\s*[\"']preload[\"'][^>]*as\s*=\s*[\"']font|<link[^>]*as\s*=\s*[\"']font[\"'][^>]*rel\s*=\s*[\"']preload", self.markup_joined + "\n" + self.js_joined, re.I)) or bool(
            re.search(r"preload\s*:\s*true|preload:\s*\[", self.js_joined))
        for rec in self.css_files:
            for m in re.finditer(r"@font-face\s*\{([^}]*)\}", rec["text"]):
                any_font_face = True
                body = m.group(1)
                fm = re.search(r"font-display\s*:\s*([\w-]+)", body)
                if not fm or fm.group(1).lower() in ("auto", "block"):
                    self.add("font-no-display-swap", rec, m.start(),
                             message="@font-face %s. Without `swap`/`optional`, text is invisible or late during font load."
                                     % ("has font-display: %s" % fm.group(1) if fm else "has no font-display"))
                src = re.search(r"src\s*:\s*([^;]+)", body)
                if src and re.search(r"url\s*\(", src.group(1)) and not re.search(r"woff2", src.group(1) + body, re.I):
                    if re.search(r"\.(?:ttf|otf|eot)\b", src.group(1), re.I):
                        self.add("font-legacy-format", rec, m.start(),
                                 message="@font-face serves legacy formats (.ttf/.otf/.eot) without woff2.")
                if src and re.search(r"url\s*\(", src.group(1)) and not uses_next_font and not has_preload:
                    self.add("font-not-preloaded", rec, m.start(),
                             message="Self-hosted @font-face source is not preloaded (no <link rel=preload as=font> / preload:true found) and next/font is not used.")
        for rec in self.markup_files:
            if rec["ext"] in (".md", ".mdx"):
                continue
            for m in re.finditer(r"<link[^>]+fonts\.googleapis\.com[^>]*>", rec["text"]):
                tag = m.group(0)
                if "display=swap" not in tag and "display=optional" not in tag:
                    self.add("font-no-display-swap", rec, m.start(),
                             message="Google Fonts stylesheet URL has no display=swap (or optional); add &display=swap.")
        if re.search(r"fonts\.googleapis\.com", self.markup_joined + self.js_joined) and not re.search(r"fonts\.gstatic\.com", self.markup_joined + self.js_joined):
            rec = next((r for r in self.markup_files if "fonts.googleapis.com" in r["text"]), None)
            if rec:
                m = re.search(r"fonts\.googleapis\.com", rec["text"])
                self.add("font-google-no-preconnect", rec, m.start() if m else 0,
                         message="Google Fonts are requested but no preconnect to https://fonts.gstatic.com (crossorigin) was found.")

        # generic default fonts
        if any_font_face or uses_next_font or re.search(r"fonts\.googleapis\.com", self.markup_joined + self.js_joined):
            return
        families = []
        for rec in self.css_files:
            for m in re.finditer(r"font-family\s*:\s*([^;{}]+)", rec["css"]):
                families.append((m.group(1).strip(), rec, m.start()))
        tw_cfg_fonts = []
        for rec in self.tailwind_config:
            if "fontFamily" in rec["text"]:
                tw_cfg_fonts.append(rec)
        if not families and not tw_cfg_fonts:
            return
        allowed = {"inter", "system-ui", "-apple-system", "blinkmacsystemfont", "segoe ui", "roboto", "helvetica neue",
                   "helvetica", "arial", "sans-serif", "ui-sans-serif", "ui-serif", "ui-monospace", "sfmono-regular",
                   "menlo", "monaco", "consolas", "liberation mono", "courier new", "monospace", "georgia", "serif",
                   "inherit", "initial", "revert", "var(--font-geist-sans)", "var(--font-geist-mono)", "geist", "geist mono"}
        non_generic = []
        inter_seen = False
        for fam, rec, pos in families:
            names = [re.sub(r"[\"']", "", x).strip().lower() for x in fam.split("var(")[0].split(",")]
            names = [n for n in names if n and not n.startswith("var(")]
            for n in names:
                if n == "inter":
                    inter_seen = True
                if n not in allowed and not n.startswith("var("):
                    non_generic.append(n)
        if non_generic:
            return
        if tw_cfg_fonts:
            # check if config defines a custom font family (anything beyond default)
            cfg = tw_cfg_fonts[0]["text"]
            if re.search(r"fontFamily", cfg) and not re.search(r"Inter|Geist|system-ui", cfg):
                return
        if families:
            fam, rec, pos = families[0]
            self.add("generic-default-fonts", rec, pos,
                     message="Font stack is stock defaults only%s; no custom or curated webfont detected." % (" (Inter)" if inter_seen else ""))
        elif tw_cfg_fonts:
            rec = tw_cfg_fonts[0]
            m = re.search(r"fontFamily", rec["text"])
            self.add("generic-default-fonts", rec, m.start() if m else 0,
                     message="tailwind.config declares fontFamily but no custom webfont/@font-face was detected; likely Inter/system stack.")

    def check_surface_perf(self):
        # backdrop-filter
        for rec in self.css_files:
            for sel, body, s_start, b_start in self.css_parsed(rec):
                for prop, val, off in css_decls(body):
                    if prop in ("backdrop-filter", "-webkit-backdrop-filter", "filter"):
                        for bm in re.finditer(r"blur\s*\(\s*([\d.]+)\s*(px|rem|em)?\s*\)", val):
                            radius = float(bm.group(1))
                            unit = bm.group(2) or "px"
                            px = radius * 16 if unit in ("rem", "em") else radius
                            threshold = 16 if prop != "filter" else 24
                            if px > threshold:
                                self.add("heavy-backdrop-blur", rec, b_start + off,
                                         message="`%s` blur is %.0fpx (threshold ~%dpx); a full-screen or large-layer blur is costly, especially while scrolling or animated."
                                                 % (prop, px, threshold))
                    if prop in ("backdrop-filter", "-webkit-backdrop-filter"):
                        self.add("backdrop-count", None, None, line=1, evidence="", severity="info") if False else None
        bf_count = 0
        for rec in self.css_files:
            bf_count += len(re.findall(r"(?<!-)\bbackdrop-filter\s*:|backdrop-blur(?:-[\w\[\]\.]+)?\b", rec["css"]))
        for rec in self.markup_files:
            if rec["ext"] not in (".md", ".mdx"):
                bf_count += len(re.findall(r"\bbackdrop-blur(?:-[\w\[\]\.]+)?\b", rec["text"]))
        if bf_count >= 3:
            rec = next((r for r in self.css_files if "backdrop-filter" in r["css"]), None) or next(
                (r for r in self.markup_files if "backdrop-blur" in r["text"]), None)
            if rec:
                m = re.search(r"backdrop-filter|backdrop-blur", rec["text"])
                self.add("many-backdrop-filters", rec, m.start() if m else 0,
                         message="%d backdrop-filter / backdrop-blur usages across the project; each one forces compositing/readback. Keep blur to fixed nav/modals." % bf_count)
        for rec in self.markup_files:
            if rec["ext"] in (".md", ".mdx"):
                continue
            for m in re.finditer(r"backdrop-blur-(?:\[(\d+(?:\.\d+)?)px\]|2xl|3xl)", rec["text"]):
                px = float(m.group(1)) if m.group(1) else (40 if "2xl" in m.group(0) else 64)
                if px > 16:
                    self.add("heavy-backdrop-blur", rec, m.start(),
                             message="Tailwind `%s` (~%.0fpx blur) on an element; verify it is not a large/scrolling layer." % (m.group(0), px))

        # z-index
        for rec in self.css_files:
            vals = []
            for sel, body, s_start, b_start in self.css_parsed(rec):
                for prop, val, off in css_decls(body):
                    if prop == "z-index":
                        try:
                            vals.append((int(val.strip()), b_start + off, val.strip()))
                        except ValueError:
                            pass
            for m in re.finditer(r"\bz-\[(\d+)\]", rec["css"]):
                vals.append((int(m.group(1)), m.start(), m.group(0)))
            if vals:
                maxv = max(v for v, _, _ in vals)
                # Conservative: coherent layering stacks (e.g. canvas/chrome/modal up to ~999, a few dozen
                # layers) are common authored systems. Flag only clearly extreme outliers or heavy sprawl.
                if maxv >= 1000 or len(vals) > 40:
                    sev = "medium" if (maxv >= 1000 or len(vals) > 60) else "low"
                    conf = "high" if maxv >= 1000 else "medium"
                    pos = max(vals, key=lambda t: t[1])[1]
                    if maxv >= 1000:
                        pos = next(p for v, p, _ in vals if v == maxv)
                    self.add("z-index-abuse", rec, pos, severity=sev, confidence=conf,
                             message="%d z-index declarations in file, max %d. Use a small token-based stacking scale." % (len(vals), maxv))
        for rec in self.markup_files:
            if rec["ext"] in (".md", ".mdx"):
                continue
            vals = [(int(m.group(1)), m.start()) for m in re.finditer(r"\bz-\[(\d+)\]", rec["text"])]
            if vals:
                maxv = max(v for v, _ in vals)
                all_z = re.findall(r"\bz-(?:\[(\d+)\]|(\d+))", rec["text"])
                if maxv >= 1000:
                    self.add("z-index-abuse", rec, next(p for v, p in vals if v == maxv),
                             severity="medium" if maxv >= 5000 else "low",
                             message="Arbitrary z-index %d in className; use the Tailwind scale/tokens." % maxv)

        # will-change count
        wc = 0
        wc_rec = None
        wc_pos = 0
        for rec in self.css_files:
            for m in re.finditer(r"will-change\s*:", rec["css"]):
                wc += 1
                if wc_rec is None:
                    wc_rec, wc_pos = rec, m.start()
        for rec in self.markup_files:
            if rec["ext"] in (".md", ".mdx"):
                continue
            for m in re.finditer(r"\bwill-change-[\w-]+", rec["text"]):
                wc += 1
                if wc_rec is None:
                    wc_rec, wc_pos = rec, m.start()
        if wc > 10 and wc_rec:
            self.add("will-change-overuse", wc_rec, wc_pos,
                     message="%d will-change declarations/utilities; permanent will-change on many elements wastes GPU memory. Scope dynamically." % wc)

    def check_colors_tokens(self):
        # collect tokens
        defined = {}
        for rec in self.css_files:
            for m in re.finditer(r"(--[a-zA-Z0-9_-]+)\s*:", rec["css"]):
                defined.setdefault(m.group(1), (rec, m.start()))
        used = set()
        for rec in self.files:
            if rec["ext"] in TEXT_EXTS:
                for m in re.finditer(r"var\(\s*(--[a-zA-Z0-9_-]+)", rec["text"]):
                    used.add(m.group(1))
                for m in re.finditer(r"getPropertyValue\(\s*['\"](--[a-zA-Z0-9_-]+)['\"]", rec["text"]):
                    used.add(m.group(1))
                for m in re.finditer(r"['\"](--[a-zA-Z0-9_-]+)['\"]\s*:", rec["text"]):
                    used.add(m.group(1))
        unused = [k for k in defined if k not in used]
        if len(defined) >= 8 and len(unused) >= max(5, int(0.4 * len(defined))):
            rec, pos = defined[unused[0]]
            self.add("unused-css-vars", rec, pos,
                     message="%d of %d defined CSS custom properties are never referenced (e.g. %s)."
                             % (len(unused), len(defined), ", ".join(unused[:5])))

        # hex colours outside token blocks and tailwind config
        hex_counts = {}
        first_hex = None
        token_files = 0
        for rec in self.css_files:
            masked = mask_css_root(rec["css"])
            token_files += len(re.findall(r"--[a-zA-Z0-9_-]+\s*:", rec["css"]))
            for m in re.finditer(r"#[0-9a-fA-F]{3,8}\b", masked):
                h = m.group(0).lower()
                hex_counts[h] = hex_counts.get(h, 0) + 1
                if first_hex is None:
                    first_hex = (rec, m.start(), h)
        for rec in self.markup_files + self.js_files:
            if rec["ext"] in (".md", ".mdx"):
                continue
            for m in re.finditer(r"#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b", rec["text"]):
                if self.tailwind_config and rec["rel"] in [t["rel"] for t in self.tailwind_config]:
                    continue
                h = m.group(0).lower()
                # skip obvious non-colour hex (ids) - require 6-digit or 3-digit with common leading
                if len(h) in (4, 7):
                    hex_counts[h] = hex_counts.get(h, 0) + 1
                    if first_hex is None:
                        first_hex = (rec, m.start(), h)
        total_hex = sum(hex_counts.values())
        token_files = len(defined)
        if total_hex >= 12:
            top = sorted(hex_counts.items(), key=lambda kv: (-kv[1], kv[0]))[:6]
            top_s = ", ".join("%s x%d" % (h, c) for h, c in top)
            if token_files == 0:
                rec, pos, _ = first_hex
                self.add("inline-hex-colors", rec, pos, severity="medium",
                         message="%d hex colours (%d unique) and 0 CSS custom properties: no colour token system. Top: %s" % (total_hex, len(hex_counts), top_s))
            elif total_hex >= 12:
                rec, pos, _ = first_hex
                self.add("inline-hex-colors", rec, pos, severity="low",
                         message="%d ad-hoc hex colours outside :root/token blocks vs %d defined custom properties. Top: %s" % (total_hex, token_files, top_s))

        # default blue palette
        blue_hits = []
        for rec in self.markup_files + self.js_files:
            if rec["ext"] in (".md", ".mdx"):
                continue
            for m in re.finditer(r"#(?:3b82f6|2563eb|1d4ed8|60a5fa)\b|\b(?:bg|text|border|from|to|ring)-(?:blue|indigo)-(?:500|600)\b", rec["text"], re.I):
                blue_hits.append((rec, m.start(), m.group(0)))
        for rec in self.css_files:
            for m in re.finditer(r"#(?:3b82f6|2563eb|1d4ed8|60a5fa)\b", rec["css"], re.I):
                blue_hits.append((rec, m.start(), m.group(0)))
        if len(blue_hits) >= 2:
            rec, pos, _ = blue_hits[0]
            self.add("default-blue-palette", rec, pos,
                     message="Default blue palette values used %d times (e.g. %s); reads as stock Tailwind unless it is the real brand colour."
                             % (len(blue_hits), ", ".join(sorted({h[2] for h in blue_hits})[:3])))

        # gradient combos
        grad_hits = []
        for rec in self.markup_files:
            if rec["ext"] in (".md", ".mdx"):
                continue
            for m in re.finditer(r"\bbg-gradient-to-(?:r|br|b|tr|bl)\b", rec["text"]):
                grad_hits.append((rec, m.start()))
        for rec in self.css_files:
            for m in re.finditer(r"linear-gradient\s*\(\s*(?:90deg|to right|135deg|to bottom right)", rec["css"]):
                grad_hits.append((rec, m.start()))
        if len(grad_hits) >= 2:
            rec, pos = grad_hits[0]
            self.add("generic-gradient-combos", rec, pos,
                     message="%d directional gradient declarations/utilities; repeated gradient fills are a template tell unless art-directed." % len(grad_hits))

    def check_layout_semantics(self):
        root_sel_re = re.compile(r"(?<![.#\w-])(html|body)(?![\w-])")
        control_sel_re = re.compile(r"btn|button|close|social|toggle|chip|tag|hamburger")
        control_tag_re = re.compile(r"^(?:button|a|summary|input|select|textarea)(?![\w-])|\[role\s*=\s*[\"']?(?:button|link|menuitem|tab)\b")
        non_interactive_tag_re = re.compile(r"^(?:span|svg|i|em|strong|b|small|div|p|img|canvas|path|use)\b")
        pseudo_element_re = re.compile(r"::|:(?:before|after|first-line|first-letter|marker|placeholder|selection|backdrop)\b")

        def selector_sets_target(sel):
            """True only when the rule sizes the interactive target itself, not a child/pseudo inside it."""
            if pseudo_element_re.search(sel):
                return False
            # Split on combinators (descendant, child, sibling) to inspect the final compound.
            compounds = [c for c in re.split(r"\s*[>+~]\s*|\s+", sel.strip()) if c]
            if not compounds:
                return False
            target = compounds[-1]
            if control_tag_re.search(target):
                return True
            if non_interactive_tag_re.match(target):
                return False
            # A class/id/attr on a child element only counts when the target itself looks like a control.
            class_tokens = re.findall(r"[.#]([a-zA-Z0-9_-]+)", target)
            for tok in class_tokens:
                if control_sel_re.search(tok):
                    return True
            return False

        for rec in self.css_files:
            css = rec["css"]
            has_dvh = bool(re.search(r"\b[dsl]vh\b", css))
            for sel, body, s_start, b_start in self.css_parsed(rec):
                s_clean = re.sub(r"\s+", " ", sel).strip().lower()
                # pure root selectors: "html", "body", "html, body", "html:focus", "html.dark", "body.home"
                parts = [p.strip() for p in s_clean.split(",")]
                is_root_sel = bool(parts) and all(
                    re.match(r"^(html|body)(?![\w-])(?:[.:#\[][^\s>+~]*)?$", p.strip()) for p in parts if p.strip())
                for prop, val, off in css_decls(body):
                    v = val.strip()
                    # --- any selector ---
                    if prop in ("height", "min-height") and re.search(r"\b100vh\b", v) and not has_dvh:
                        self.add("viewport-height-100vh-no-dvh", rec, b_start + off,
                                 message="`%s: %s` on `%s` with no dvh/svh/lvh anywhere in this CSS file; mobile browser chrome makes 100vh overflow or jump. Add a 100dvh/svh rule." % (prop, v, s_clean[:36]))
                    if prop in ("width", "height", "min-width", "min-height") and control_sel_re.search(s_clean) and selector_sets_target(s_clean):
                        vm = re.match(r"^([\d.]+)(px|rem|em)$", v)
                        if vm:
                            px = float(vm.group(1)) * (16 if vm.group(2) in ("rem", "em") else 1)
                            if 0 < px < 24:
                                self.add("touch-target-too-small", rec, b_start + off,
                                         message="`%s` sets %s: %s (%.0fpx) on `%s` - below the 24x24 CSS px AA minimum unless the spacing exception applies." % (s_clean[:30], prop, v, px, s_clean[:30]))
                    if prop == "outline" and re.match(r"^(?:none|0)(?:\s|$)", v):
                        if re.search(r"focus|(?:^|[\s,>])\*|:focus-within|\ba\b|\bbutton\b|\binput\b|\btextarea\b|\bselect\b", s_clean):
                            self._outline_removals.append((rec, b_start + off, s_clean))
                    if prop == "user-select" and re.search(r"\bnone\b", v):
                        if re.fullmatch(r"\*|:root|html|body|\*, \*::before, \*::after|\*,::before,::after", s_clean):
                            self.add("user-select-none-global", rec, b_start + off,
                                     message="`user-select: none` on `%s` prevents selecting/copying all page text." % s_clean[:30])
                    # --- root scroll container only ---
                    if is_root_sel:
                        if re.search(r"^overflow(?:-[xy])?$", prop) and re.search(r"\bhidden\b", v):
                            sev = "medium" if prop == "overflow" else "low"
                            self.add("root-overflow-hidden", rec, b_start + off, severity=sev,
                                     message="`%s { %s: %s }` on the root scroll container; this can break position: sticky, anchor scrolling and scroll restoration. Prefer overflow-x: clip on a wrapper." % (s_clean[:36], prop, v))
                        if prop == "scroll-snap-type" and re.search(r"\by\s+mandatory\b", v):
                            self.add("scroll-snap-mandatory-root", rec, b_start + off,
                                     message="Mandatory y scroll-snap on `%s` traps wheel/trackpad users inside sections." % s_clean[:30])
                        if prop == "touch-action" and re.search(r"\bnone\b", v):
                            self.add("scroll-snap-mandatory-root", rec, b_start + off, severity="low",
                                     message="`touch-action: none` on `%s` disables native pan/zoom gestures." % s_clean[:30])
                    elif prop == "scroll-snap-type" and re.search(r"\by\s+mandatory\b", v):
                        # section-level mandatory snap is still worth a note
                        self.add("scroll-snap-mandatory-root", rec, b_start + off, severity="low", confidence="low",
                                 message="Mandatory y scroll-snap on `%s`; verify it does not trap keyboard/trackpad scrolling." % s_clean[:30])

        # tailwind-specific
        for rec in self.markup_files:
            if rec["ext"] in (".md", ".mdx"):
                continue
            text = rec["text"]
            for m in re.finditer(r"<body\b[^>]*\b(?:className|class)\s*=\s*[\"'][^\"']*\b(?:overflow-hidden|overflow-y-hidden)\b", text):
                self.add("root-overflow-hidden", rec, m.start(), severity="medium",
                         message="<body class=\"overflow-hidden\"> locks the document scroller; breaks sticky, anchor links and keyboard scroll.")
            for m in re.finditer(r"<body\b[^>]*\b(?:className|class)\s*=\s*[\"'][^\"']*\bselect-none\b", text):
                self.add("user-select-none-global", rec, m.start(),
                         message="<body class=\"select-none\"> disables text selection for the whole page.")
            for m in re.finditer(r"<body\b[^>]*\b(?:className|class)\s*=\s*[\"'][^\"']*\b(?:h-screen|min-h-screen)\b", text):
                if not re.search(r"\b(?:min-)?h-(?:\[100[ds]vh\]|dvh|svh)\b|100[ds]vh", text + self.css_joined):
                    self.add("viewport-height-100vh-no-dvh", rec, m.start(),
                             message="`h-screen`/`min-h-screen` on body with no dvh/svh anywhere; mobile URL bar causes overflow. Use min-h-dvh.")
            # touch target tailwind
            for m in re.finditer(r"<(?:button|a)\b", text):
                tag, end = extract_tag(text, m.start())
                if not tag:
                    continue
                tmx = re.search(r"\b(?:className|class)\s*=\s*[\"']([^\"']*)[\"']", tag)
                if not tmx:
                    continue
                classes = tmx.group(1).split()
                small = [c for c in classes if re.fullmatch(r"(?:w|h|size)-(?:2(?:\.5)?|3(?:\.5)?|4(?:\.5)?|5)\b", c) and not re.search(r"\b(?:px|py|p)-", tmx.group(1))]
                has_other_dim = any(re.fullmatch(r"(?:w|h|size)-(?:6|7|8|9|10|11|12|14|16|20|24|screen|full|auto|fit|\[.*\])", c) or re.search(r"^(?:px|py|p)-\d", c) for c in classes)
                if len(small) >= 1 and not has_other_dim and re.search(r"\b(?:inline-flex|flex|grid|block)\b", tmx.group(1)):
                    self.add("touch-target-too-small", rec, m.start(), severity="low", confidence="low",
                             message="Icon/link control uses %s (<24px) with no padding utility; verify rendered hit area is at least 24x24 CSS px." % " ".join(small))
            for m in re.finditer(r"focus:outline-none|focus-visible:outline-none|outline-none", text):
                # only count if on focus or interactive
                self._tw_outline_removals.append((rec, m.start(), m.group(0)))
            # heading order / page checks
            if re.search(r"<body\b|<h[1-6]\b", text):
                levels = [int(x) for x in re.findall(r"<h([1-6])\b", text)]
                if levels:
                    prev = levels[0]
                    bad = None
                    for lv in levels[1:]:
                        if lv > prev + 1:
                            bad = (prev, lv)
                            break
                        if lv < prev:
                            # going back to a shallower level is fine if a parent exists; ignore
                            pass
                        prev = lv if lv > prev else prev
                    if bad:
                        self.add("heading-order-skip", rec, text.find("<h%d" % bad[1]),
                                 message="Heading level jumps from h%d to h%d in this file." % bad)
                    elif levels.count(1) > 1:
                        self.add("heading-order-skip", rec, text.find("<h1"),
                                 message="%d <h1> elements in one page file; keep one h1 and use h2 sections." % levels.count(1))

        # outline resolution
        focus_ok = bool(re.search(r":focus-visible|focus-visible:|focus:ring|focus-visible:ring|:focus\s*\{|:focus-visible\s*\{", self.css_joined + "\n" + self.markup_joined))
        removals = getattr(self, "_outline_removals", []) + [t for t in getattr(self, "_tw_outline_removals", []) if not focus_ok or t[2] == "focus:outline-none"]
        if removals:
            if not focus_ok:
                rec, pos, sel = removals[0]
                self.add("outline-removed-no-focus-style", rec, pos,
                         message="Focus outline removed (`%s`) and no :focus-visible / focus:ring style exists anywhere in the project." % sel[:40])
            else:
                rec, pos, sel = removals[0]
                self.add("outline-removed-verify-focus", rec, pos,
                         message="%d outline removal(s) found while some focus styling exists; verify each control still has a visible focus-visible style and that sticky headers do not cover it." % len(removals))

    def check_page_structure(self):
        # html lang / viewport
        for rec in self.html_files + self.jsx_files:
            if rec["ext"] in (".md", ".mdx"):
                continue
            text = rec["text"]
            for m in re.finditer(r"<html\b", text, re.I):
                tag, end = extract_tag(text, m.start())
                if tag and not re.search(r"\blang\s*=", tag):
                    self.add("html-missing-lang", rec, m.start(), message="<html> has no lang attribute; screen readers may use the wrong pronunciation rules.")
            if rec["ext"] in HTML_EXTS and re.search(r"<head\b", text, re.I):
                if not re.search(r"<meta[^>]+name\s*=\s*[\"']viewport[\"']", text, re.I):
                    m = re.search(r"<head\b", text, re.I)
                    self.add("viewport-meta-missing", rec, m.start() if m else 0, message="No viewport meta tag found in <head>.")
            for m in re.finditer(r"<meta[^>]+name\s*=\s*[\"']viewport[\"'][^>]*>", text, re.I):
                if re.search(r"user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*(?:1(?:\.0+)?|0\.\d+)(?=[,\"'])", m.group(0), re.I):
                    self.add("zoom-disabled-meta", rec, m.start(), message="Viewport meta disables or caps pinch zoom (`%s`)." % norm_ws(m.group(0))[:100])
            for m in re.finditer(r"tabIndex\s*=\s*\{?\s*[\"']?([1-9]\d*)|\btabindex\s*=\s*[\"']([1-9]\d*)", text):
                self.add("positive-tabindex", rec, m.start(), message="Positive tabindex changes focus order; rely on DOM order and tabindex=0.")
            for m in re.finditer(r"<(marquee|blink)\b", text, re.I):
                self.add("obsolete-motion-elements", rec, m.start(), message="Obsolete `<%s>` element used." % m.group(1).lower())

        # main landmark / page files
        page_files = []
        for rec in self.markup_files:
            if rec["ext"] in (".md", ".mdx"):
                continue
            rel = rec["rel"]
            if rec["ext"] in HTML_EXTS or "<body" in rec["text"] or re.search(
                    r"(^|/)(?:app)/(?:.*/)?page\.(?:t|j)sx?$|(^|/)(?:pages|routes)/[^/]+\.(?:t|j)sx?$|(^|/)src/pages/|(^|/)index\.(?:t|j)sx?$|(^|/)App\.(?:t|j)sx?$|(^|/)main\.(?:t|j)sx?$",
                    rel):
                page_files.append(rec)
        any_main = bool(re.search(r"<main\b", self.markup_joined, re.I))
        if page_files and not any_main:
            rec = page_files[0]
            m = re.search(r"<body\b|<div\b|<h1\b|<section\b", rec["text"])
            self.add("missing-main-landmark", rec, m.start() if m else 0,
                     message="%d page file(s) found but no <main> landmark anywhere in the project." % len(page_files))
        elif page_files:
            flagged = 0
            for rec in page_files:
                if rec["ext"] in HTML_EXTS and "<body" in rec["text"] and not re.search(r"<main\b", rec["text"], re.I) and flagged < 3:
                    m = re.search(r"<body\b", rec["text"], re.I)
                    self.add("missing-main-landmark", rec, m.start() if m else 0,
                             message="HTML page has <body> content but no <main> element.")
                    flagged += 1

        # inputs
        for rec in self.markup_files:
            if rec["ext"] in (".md", ".mdx"):
                continue
            text = rec["text"]
            if not re.search(r"<(?:input|select|textarea)\b", text, re.I):
                continue
            label_for = set(re.findall(r"<label\b[^>]*\b(?:htmlFor|for)\s*=\s*[\"']([^\"']+)[\"']", text, re.I))
            label_spans = []
            for lm in re.finditer(r"<label\b", text, re.I):
                ltag, lend = extract_tag(text, lm.start())
                close = text.lower().find("</label>", lend)
                label_spans.append((lm.start(), close if close > 0 else lend))
            for m in re.finditer(r"<(?:input|select|textarea)\b", text, re.I):
                tag, end = extract_tag(text, m.start())
                if not tag:
                    continue
                if re.match(r"<input\b", tag, re.I):
                    tm = re.search(r"\btype\s*=\s*[\"']?([\w-]+)", tag)
                    if tm and tm.group(1).lower() in ("hidden", "submit", "button", "reset", "image"):
                        continue
                if re.search(r"aria-label(?:ledby)?\s*=|\btitle\s*=|\{\.\.\.", tag):
                    continue
                idm = re.search(r"\bid\s*=\s*[\"']([^\"']+)[\"']", tag)
                if idm and idm.group(1) in label_for:
                    continue
                if any(a <= m.start() <= b for a, b in label_spans):
                    continue
                self.add("input-without-label", rec, m.start(),
                         message="Form control `%s` has no label[for], wrapping label, aria-label or aria-labelledby%s."
                                 % (norm_ws(tag)[:70], " (placeholder is not a label)" if "placeholder" in tag else ""))

        # icon-only buttons and links
        for rec in self.markup_files:
            if rec["ext"] in (".md", ".mdx"):
                continue
            text = rec["text"]
            for m in re.finditer(r"<button\b([^>]*)>(.*?)</button\s*>", text, re.I | re.S):
                if len(m.group(0)) > 1500:
                    continue
                attrs, inner = m.group(1), m.group(2)
                if re.search(r"aria-label(?:ledby)?\s*=|\btitle\s*=|\{\.\.\.", attrs):
                    continue
                plain = re.sub(r"<svg\b[\s\S]*?</svg\s*>|<svg\b[^>]*/>|<([A-Z]\w*)\b[^>]*/>|<img\b[^>]*>|<[^>]+>", "", inner)
                plain = re.sub(r"\{[^{}]*\}", "", plain)  # JSX expressions unknown -> ignore
                plain = re.sub(r"&[a-z]+;", "", plain)
                plain_letters = re.sub(r"[^\w]", "", plain)
                compact = re.sub(r"<svg\b[\s\S]*?</svg\s*>|<[^>]+>|\s", "", inner)
                looks_icon_only = (not plain_letters) and (bool(compact) or re.search(r"<svg|<Icon|<img|<([A-Z]\w*)", inner))
                if looks_icon_only and not re.search(r"<span[^>]*sr-only", inner, re.I):
                    self.add("icon-button-no-accessible-name", rec, m.start(),
                             message="Icon-only <button> has no accessible name: add aria-label (e.g. aria-label=\"Close menu\") or visually hidden text. Inner: %s"
                                     % norm_ws(inner)[:60])
            for m in re.finditer(r"<a\b([^>]*\bhref\s*=[^>]*)>(.*?)</a\s*>", text, re.I | re.S):
                if len(m.group(0)) > 1500:
                    continue
                attrs, inner = m.group(1), m.group(2)
                if re.search(r"aria-label(?:ledby)?\s*=|\btitle\s*=|\{\.\.\.", attrs):
                    continue
                plain = re.sub(r"<svg\b[\s\S]*?</svg\s*>|<[^>]+>", "", inner)
                plain = re.sub(r"\{[^{}]*\}", "", plain)
                compact = re.sub(r"<svg\b[\s\S]*?</svg\s*>|<[^>]+>|\s", "", inner)
                if (not re.sub(r"[^\w]", "", plain)) and re.search(r"<svg|<Icon|<img", inner) and not re.search(r"sr-only", inner, re.I):
                    self.add("icon-button-no-accessible-name", rec, m.start(),
                             message="Icon-only <a> link has no accessible name: add aria-label or visually hidden link text.")

    def check_content(self):
        for rec in self.markup_files + self.js_files + [f for f in self.files if f["ext"] in (".json", ".txt")]:
            if rec["ext"] in (".css", ".scss", ".sass", ".less"):
                continue
            text = rec["text"]
            for m in re.finditer(r"\blorem\s+ipsum\b|\blorem\s+dolor\s+sit\b", text, re.I):
                self.add("lorem-ipsum-copy", rec, m.start(), message="Lorem ipsum placeholder copy found in shipped source.")
            for m in re.finditer(r"\b(?:your company|company name|your brand|brand name|insert (?:text|copy|headline)|placeholder text|tagline here|acme corp|john doe|jane doe|hello@example\.com|example\.com)\b", text, re.I):
                # skip comments in JS/CSS-ish false positives? keep low confidence
                self.add("placeholder-copy", rec, m.start(), message="Placeholder copy/sample identity `%s` found; replace with specific brand copy." % m.group(0))
            year_now = datetime.now().year
            for m in re.finditer(r"(?:©|&copy;|\(c\))\s*(20\d{2})\b", text):
                y = int(m.group(1))
                if y < year_now:
                    self.add("stale-copyright-year", rec, m.start(), message="Copyright year %d is older than %d." % (y, year_now))
            # emoji as icons (markup only)
            if rec["ext"] in (".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".astro"):
                emojis = []
                for m in re.finditer("[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B50\u2705\u274C]", text):
                    emojis.append((m.start(), m.group(0)))
                if len(emojis) >= 3:
                    pos, ch = emojis[0]
                    self.add("emoji-as-icons", rec, pos, message="%d emoji characters in markup (e.g. %s %s %s); emoji-as-icons reads as placeholder/template unless intentional." %
                             (len(emojis), emojis[0][1], emojis[1][1] if len(emojis) > 1 else "", emojis[2][1] if len(emojis) > 2 else ""))

    def check_scroll_js(self):
        for rec in self.js_files + self.jsx_files:
            text = rec["text"]
            for m in re.finditer(r"addEventListener\s*\(\s*['\"](?:wheel|mousewheel|touchmove)['\"]|onWheel\s*=|onTouchMove\s*=", text):
                if re.search(r"preventDefault\s*\(", text):
                    self.add("scroll-jacking-wheel-preventdefault", rec, m.start(),
                             message="wheel/touchmove handler present together with preventDefault() in this file: may hijack native scrolling.")
            for m in re.finditer(r"addEventListener\s*\(\s*['\"]scroll['\"]\s*,", text):
                call_end = find_span_end(text, m.start() + text[m.start():].find("("), "(", ")")
                call = text[m.start():call_end + 1] if call_end > 0 else text[m.start():m.start() + 180]
                if "passive" not in call:
                    self.add("scroll-listener-not-passive", rec, m.start(), confidence="low",
                             message="scroll listener registered without `{ passive: true }`; verify it does not block scrolling and make it passive where possible.")
            if re.search(r"requestAnimationFrame", text) and re.search(r"getBoundingClientRect|offsetHeight|offsetWidth|getComputedStyle|scrollTop", text) and re.search(r"style\.(?:top|left|width|height|transform)", text):
                m = re.search(r"requestAnimationFrame", text)
                self.add("raf-layout-thrash", rec, m.start(), confidence="low",
                         message="rAF loop + layout reads (getBoundingClientRect/getComputedStyle/offset*) and style writes in the same file; verify reads are batched and cached.")

        # no pause control for infinite motion
        inf = None
        for rec in self.css_files:
            m = re.search(r"animation(?:-name)?\s*:[^;{}]*\binfinite\b", rec["css"])
            if m:
                inf = (rec, m.start())
                break
        if inf:
            pause_ctrl = bool(re.search(r"aria-label\s*=\s*[\"'][^\"']*(?:pause|stop|hide motion)|>\s*(?:pause|stop)\s*<|\b(?:togglePause|isPaused|paused)\b|animation-play-state", self.markup_joined + self.js_joined + self.css_joined, re.I))
            if not pause_ctrl:
                rec, pos = inf
                self.add("motion-no-pause-control", rec, pos, confidence="low",
                         message="Infinite CSS animation(s) found with no pause/stop control or animation-play-state toggle detected. "
                                 "If motion starts automatically and lasts >5s alongside other content, WCAG 2.2.2 requires a pause/stop/hide mechanism.")

    # --------------------------------------------------------------------- run
    def run(self):
        self._outline_removals = []
        self._tw_outline_removals = []
        checks = [
            ("reduced_motion", self.check_reduced_motion),
            ("css_motion_props", self.check_css_motion_props),
            ("effect_cleanup", self.check_effect_cleanup),
            ("gsap", self.check_gsap),
            ("lenis", self.check_lenis),
            ("webgl", self.check_webgl),
            ("images", self.check_images),
            ("video", self.check_video),
            ("cursor", self.check_cursor),
            ("fonts", self.check_fonts),
            ("surface_perf", self.check_surface_perf),
            ("colors_tokens", self.check_colors_tokens),
            ("layout_semantics", self.check_layout_semantics),
            ("page_structure", self.check_page_structure),
            ("content", self.check_content),
            ("scroll_js", self.check_scroll_js),
        ]
        for name, fn in checks:
            try:
                fn()
            except Exception as e:  # never let one heuristic kill the scan
                self.errors.append("check %s failed: %s: %s" % (name, type(e).__name__, e))

    # ------------------------------------------------------------------ report
    def build_report(self):
        order_sev = SEVERITY_RANK
        self.findings.sort(key=lambda f: (-order_sev[f["severity"]], -CONFIDENCE_RANK[f["confidence"]],
                                          f["detector"], f["file"] or "", f["line"] or 0, f["evidence"]))
        counts = {s: 0 for s in SEVERITY_ORDER}
        for f in self.findings:
            counts[f["severity"]] += 1
        by_dim = {}
        for key in DIMENSIONS:
            by_dim[key] = {"label": DIMENSIONS[key], "counts": {s: 0 for s in SEVERITY_ORDER}, "detectors": []}
        for f in self.findings:
            for d in f["dimensions"]:
                if d in by_dim:
                    by_dim[d]["counts"][f["severity"]] += 1
                    if f["detector"] not in by_dim[d]["detectors"]:
                        by_dim[d]["detectors"].append(f["detector"])
        # advisory 0-4 hints (explicitly non-authoritative)
        penalty = {"critical": 2.0, "high": 1.0, "medium": 0.5, "low": 0.25, "info": 0.0}
        advisory = {}
        for key, info in by_dim.items():
            if not info["detectors"]:
                advisory[key] = None
                continue
            pen = sum(penalty[s] * info["counts"][s] for s in SEVERITY_ORDER)
            advisory[key] = {"advisory_score_0_4": round(max(0.0, 4.0 - pen), 2), "note": "static heuristic only - not a substitute for visual/runtime review"}
        triggered = {d: c for d, c in self._hits.items() if c > 0}
        detectors_report = []
        for d in sorted(DETECTORS):
            meta = DETECTORS[d]
            if d in triggered:
                status = "triggered"
            elif d in self._na:
                status = "not_applicable"
            else:
                status = "no_signal"
            detectors_report.append({
                "id": d, "title": meta["title"], "default_severity": meta["severity"],
                "dimensions": meta["dimensions"], "status": status,
                "hits": self._hits.get(d, 0), "emitted": sum(1 for f in self.findings if f["detector"] == d),
                "na_reason": self._na.get(d),
            })
        if counts["critical"]:
            risk = "critical"
        elif counts["high"]:
            risk = "high"
        elif counts["medium"] >= 3:
            risk = "elevated"
        elif counts["medium"] >= 1:
            risk = "moderate"
        elif counts["low"]:
            risk = "minor"
        else:
            risk = "clean"
        return {
            "schema_version": SCHEMA_VERSION,
            "tool": "awwwards_scan.py",
            "tool_version": SCANNER_VERSION,
            "generated_at": now_iso(),
            "root": self.root,
            "profile": self.profile,
            "summary": {
                "static_risk": risk,
                "findings_total": len(self.findings),
                "by_severity": counts,
                "files_scanned": len(self.files),
                "bytes_scanned": sum(f["size"] for f in self.files),
                "skipped": self.skipped,
                "detectors_triggered": len(triggered),
                "detectors_total": len(DETECTORS),
                "errors": self.errors,
                "disclaimer": "Static regex/heuristic scan of source text only. It does not run the site, measure Core Web Vitals, "
                              "or judge visual quality. Verify every finding in context; low-confidence findings are leads, not defects.",
            },
            "advisory_dimensions": advisory,
            "findings": self.findings,
            "dimensions": by_dim,
            "detectors": detectors_report,
        }

    def markdown_summary(self, report, max_findings=25):
        s = report["summary"]
        lines = []
        lines.append("# awwwards_scan report")
        lines.append("")
        lines.append("- **Root:** `%s`" % report["root"])
        lines.append("- **Generated:** %s (awwwards_scan.py v%s, schema %s)" % (report["generated_at"], report["tool_version"], report["schema_version"]))
        lines.append("- **Profile:** %s" % report["profile"])
        lines.append("- **Static risk band:** **%s**" % s["static_risk"].upper())
        lines.append("- **Files scanned:** %d (%.1f KB) - skipped: binary %d, too large %d, minified %d, unsupported %d, symlink %d, unreadable %d" % (
            s["files_scanned"], s["bytes_scanned"] / 1024.0, s["skipped"]["binary"], s["skipped"]["too_large"],
            s["skipped"]["minified"], s["skipped"]["unsupported_ext"], s["skipped"]["symlink"], s["skipped"]["unreadable"]))
        lines.append("- **Findings:** %d total - critical %d / high %d / medium %d / low %d / info %d" % (
            s["findings_total"], s["by_severity"]["critical"], s["by_severity"]["high"], s["by_severity"]["medium"],
            s["by_severity"]["low"], s["by_severity"]["info"]))
        lines.append("")
        if s["errors"]:
            lines.append("> Scanner notes: " + "; ".join(s["errors"]))
            lines.append("")
        lines.append("## Top findings (by severity, then confidence)")
        lines.append("")
        if not self.findings:
            lines.append("No findings. Static heuristics found nothing to flag - this is not proof of quality; complete the visual/runtime audit.")
        for i, f in enumerate(self.findings[:max_findings], 1):
            loc = "`%s`%s" % (f["file"], ":%d" % f["line"] if f["line"] else "") if f["file"] else "(project-level)"
            lines.append("### %d. [%s][%s] %s" % (i, f["severity"].upper(), f["confidence"], f["title"]))
            lines.append("- **Detector:** `%s` - %s" % (f["detector"], loc))
            if f["evidence"]:
                lines.append("- **Evidence:** `%s`" % f["evidence"].replace("`", "'"))
            lines.append("- **Why it matters:** %s" % f["message"])
            lines.append("- **Fix hint:** %s" % f["fix"])
            if f["wcag"]:
                lines.append("- **WCAG:** %s" % ", ".join(f["wcag"]))
            lines.append("")
        remaining = len(self.findings) - min(len(self.findings), max_findings)
        if remaining > 0:
            lines.append("_%d more findings are in the JSON output._" % remaining)
            lines.append("")
        lines.append("## Advisory dimension hints (0-4, heuristic, NOT the audit score)")
        lines.append("")
        lines.append("| Dimension | Advisory | Findings (sev) | Detectors |")
        lines.append("|---|---|---|---|")
        for key, info in report["dimensions"].items():
            adv = report["advisory_dimensions"][key]
            val = "-" if adv is None else "%.2f" % adv["advisory_score_0_4"]
            c = info["counts"]
            cnt = "c%d h%d m%d l%d i%d" % (c["critical"], c["high"], c["medium"], c["low"], c["info"]) if info["detectors"] else "none"
            lines.append("| %s | %s | %s | %s |" % (info["label"], val, cnt, ", ".join("`%s`" % d for d in info["detectors"][:4]) + (" …" if len(info["detectors"]) > 4 else "")))
        lines.append("")
        lines.append("---")
        lines.append("_%s_" % s["disclaimer"])
        return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------
class HintArgumentParser(argparse.ArgumentParser):
    def error(self, message):
        self.print_usage(sys.stderr)
        self.exit(
            2,
            f"{self.prog}: ERROR: {message}\n"
            f"HINT: run `python3 {self.prog} --help` for usage and supported options "
            f"(expected: python3 {self.prog} <project_dir> [--json FILE] [--md FILE]).\n",
        )


def parse_args(argv=None):
    p = HintArgumentParser(
        prog="awwwards_scan.py",
        description="Dependency-free static heuristic scanner for award-level web projects (audit lead generator).")
    p.add_argument("project_dir", help="Project directory to scan")
    p.add_argument("--json", dest="json_out", metavar="FILE", help="Write JSON report to FILE (use - for stdout)")
    p.add_argument("--md", dest="md_out", metavar="FILE", help="Write Markdown summary to FILE")
    p.add_argument("--min-severity", choices=SEVERITY_ORDER, default="info",
                   help="Minimum severity included in reports (default: info)")
    p.add_argument("--fail-on", choices=["critical", "high", "medium", "low", "info", "none"], default="high",
                   help="Exit 1 if any emitted finding is at or above this severity (default: high)")
    p.add_argument("--profile", choices=["showcase", "product", "ecommerce"], default="showcase",
                   help="Label only; carried into JSON for downstream rubric mapping (default: showcase)")
    p.add_argument("--max-file-kb", type=int, default=512, help="Skip files larger than this (default: 512)")
    p.add_argument("--top", type=int, default=25, help="Max findings shown in Markdown summary (default: 25)")
    p.add_argument("--version", action="version", version="awwwards_scan.py " + SCANNER_VERSION)
    return p.parse_args(argv)


def main(argv=None):
    args = parse_args(argv)
    if not os.path.isdir(args.project_dir):
        sys.stderr.write(
            "ERROR: project directory not found or not a directory: %s\n"
            "HINT: pass an existing project directory as the positional argument, e.g. "
            "python3 awwwards_scan.py ./my-project\n" % args.project_dir
        )
        return 2
    try:
        scanner = Scanner(args.project_dir, max_file_kb=args.max_file_kb, min_severity=args.min_severity, profile=args.profile)
        scanner.run()
        report = scanner.build_report()
    except Exception as e:  # pragma: no cover - fatal guard
        sys.stderr.write(
            "ERROR: scan failed: %s: %s\n"
            "HINT: check the project directory is readable and not a broken symlink; "
            "if it is very large, retry with --max-file-kb 128 and report the traceback if it persists.\n"
            % (type(e).__name__, e)
        )
        return 2
    # severity filter
    min_rank = SEVERITY_RANK[args.min_severity]
    for key in ("findings",):
        report[key] = [f for f in report[key] if SEVERITY_RANK[f["severity"]] >= min_rank]
    # recompute counts after filtering
    counts = {s: 0 for s in SEVERITY_ORDER}
    for f in report["findings"]:
        counts[f["severity"]] += 1
    report["summary"]["by_severity"] = counts
    report["summary"]["findings_total"] = len(report["findings"])
    report["summary"]["output_filter"] = args.min_severity

    md = scanner.markdown_summary(report, max_findings=args.top)
    try:
        if args.json_out == "-":
            sys.stdout.write(json.dumps(report, indent=2, ensure_ascii=False) + "\n")
        elif args.json_out:
            with open(args.json_out, "w", encoding="utf-8") as fh:
                json.dump(report, fh, indent=2, ensure_ascii=False)
                fh.write("\n")
        if args.md_out:
            with open(args.md_out, "w", encoding="utf-8") as fh:
                fh.write(md)
    except OSError as e:
        sys.stderr.write(
            "ERROR: cannot write output: %s\n"
            "HINT: check the --json / --md parent directories exist and are writable, "
            "or pass --json - to print JSON to stdout instead.\n" % e
        )
        return 2

    if args.json_out != "-":
        # concise console summary
        s = report["summary"]
        sys.stdout.write("awwwards_scan %s | %s | files=%d findings=%d (C%d/H%d/M%d/L%d/I%d) risk=%s\n" % (
            SCANNER_VERSION, report["root"], s["files_scanned"], s["findings_total"],
            s["by_severity"]["critical"], s["by_severity"]["high"], s["by_severity"]["medium"],
            s["by_severity"]["low"], s["by_severity"]["info"], s["static_risk"]))
        if not args.md_out and not args.json_out:
            sys.stdout.write(md)
        else:
            if args.json_out:
                sys.stdout.write("json -> %s\n" % args.json_out)
            if args.md_out:
                sys.stdout.write("md   -> %s\n" % args.md_out)
        if s["errors"]:
            sys.stdout.write("scanner notes: %s\n" % "; ".join(s["errors"]))

    if args.fail_on != "none":
        threshold = SEVERITY_RANK[args.fail_on]
        if any(SEVERITY_RANK[f["severity"]] >= threshold for f in report["findings"]):
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
