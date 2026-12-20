# Glass plate hero — a looping video plate never moves while a glass foreground performs once

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its media, copy or name. Recipe: `consentinel`. Parts of the source prompt's markup are blank (logo svg, headline lines, tagline, play button, panel subtext), so this card records structure, not those pieces.

- **id:** `site-consentinel-glass-plate` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-20 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** Glass / translucent over a looping video plate · 3 · One stage · Choreographed reveal over an ambient plate
- **recognition:** none claimed · **tech seen (prompt):** plain HTML/CSS/vanilla JS, WAAPI, `backdrop-filter`, a muted looping `<video>`; no libraries

## Mechanism (one sentence, no style words)
A full-viewport video plate (a glass sphere and blade, pale studio) loops behind everything and never animates, while the foreground, placed in the units of a measured comp, performs one entrance in four behaviours and then stays still.

## First viewport
Pale studio plate; a glass nav pill at top centre, brand mark at left, a dark primary pill at right; a two-line headline with an eyebrow and a tag row; a glass panel with a title, a shield disc and a four-stop meter; two large light-weight figures with labels and a drawn slash; a glass pill with a sphere thumbnail at bottom right. Nothing scrolls.

## Journey or states
One state. On load an inline script adds a `pre` class before first paint (foreground hidden); a WAAPI timeline of 19 calls runs from 60 ms to about 2 s, then removes the class and cancels every animation so the resting page is the authored CSS. On portrait frames the nav and the call-to-action collapse into a burger menu (open, close on any link, outside click, Escape or turning landscape).

## Layout and navigation
A 1280×960 comp expressed in `--u = min(100vw/1280, 100vh/960)`; on wide frames every element is absolutely placed by frame coordinates (`--x`, `--y`) against the card. Three tiers keyed to the SHAPE of the frame, not to a device width: desktop; compact (wrappers become a flex column, with compact landscape and rotated-phone variants); mobile (portrait up to 640 px) with a second floored scale `--t` for reading type and touch targets. The burger exists only in portrait, so it is unreachable on landscape desktop.

## Type, colour, material
Inter variable used at exact intermediate weights (200, 360, 400, 425, 470, 500, 520, 570); headline 98u, figures 100u in weight 200; a per-element horizontal scale (0.87 to 0.99) matches the comp's metrics and is dropped on phones. Glass surfaces: white 32–78% fill, 40u backdrop blur, 1.3u ring in the plate's blue, inset highlights.

## How it is made
One 10.04 s 1920×1080 H.264 clip (4.7 MB, silent) with a poster, plus a small square crop of the poster as the sphere thumbnail. No images beyond those, no libraries, one file.

## Motion and interaction
Three easings (expo-out, soft, glass). Behaviours: masked rise (headline, figures), quiet lift (eyebrow, labels, brand), glass settle (pills, panel, play, burger), accent (meter draw, shield, dot, slash). On narrow screens durations and delays are scaled by .86. Hover lifts the pills 2u. The `pre` class self-heals after 4 s. Reduced motion: the video pauses on frame 1 and follows the preference live; the `pre` class is never added, so the page renders finished. No JS or no WAAPI also renders finished.

## Take / do not take
- **Take:** a plate that never animates so the foreground's timing is fully controllable; the `pre` class added before first paint with a timed self-heal; frame-coordinate helpers in design units; tiers keyed to frame shape with a second floored scale; live reduced-motion handling of a looping video.
- **Do not take:** the glass sphere art, the security-product copy, the palette, the weight table, the sphere thumbnail.

## Known weaknesses
No acceptance checklist and no QA hook; the prompt's own markup is partly missing so it cannot be rebuilt exactly; 40u backdrop blur on several surfaces is costly on weak GPUs; the prompt does not say how muted small text holds up over a moving plate; the plate is only described, not specified as a seamless loop.
