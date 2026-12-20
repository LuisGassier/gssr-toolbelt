#!/usr/bin/env python3
"""Computed contrast report for the demo palette of SpotlightTabs.

Implements sRGB <-> OKLab/OKLCH conversion and CSS color-mix(in oklch, A p%, B)
so the ratios quoted in the handoff are computed, not claimed.
"""
import math

SURFACE = "#16120E"
TEXT = "#F4EBDC"
ACCENT = "#F0A63A"


def hex_to_srgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def linear_to_srgb(c):
    c = max(0.0, min(1.0, c))
    return 12.92 * c if c <= 0.0031308 else 1.055 * (c ** (1 / 2.4)) - 0.055


def srgb_to_oklab(r, g, b):
    r, g, b = (srgb_to_linear(v) for v in (r, g, b))
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l_, m_, s_ = (v ** (1 / 3) if v >= 0 else -((-v) ** (1 / 3)) for v in (l, m, s))
    return (
        0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
        1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
        0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_,
    )


def oklab_to_srgb(L, a, b):
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return tuple(linear_to_srgb(v) for v in (r, g, bl))


def oklch(h):
    r, g, b = hex_to_srgb(h)
    L, a, b_ = srgb_to_oklab(r, g, b)
    C = math.hypot(a, b_)
    H = math.degrees(math.atan2(b_, a)) % 360
    return L, C, H


def oklch_to_srgb(L, C, H):
    rad = math.radians(H)
    return oklab_to_srgb(L, C * math.cos(rad), C * math.sin(rad))


def mix_oklch(c1, p1, c2, p2):
    """Opaque color-mix(in oklch, c1 p1%, c2 p2%) with p1+p2=100."""
    L1, C1, H1 = oklch(c1)
    L2, C2, H2 = oklch(c2)
    w1, w2 = p1 / 100, p2 / 100
    dh = ((H2 - H1 + 540) % 360) - 180
    L = L1 * w1 + L2 * w2
    C = C1 * w1 + C2 * w2
    H = (H1 + dh * w2) % 360 if C > 1e-6 else H1
    return oklch_to_srgb(L, C, H)


def composite(fg, alpha, bg):
    return tuple(f * alpha + b * (1 - alpha) for f, b in zip(fg, bg))


def luminance(rgb):
    r, g, b = (srgb_to_linear(v) for v in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(fg_rgb, bg_rgb):
    a, b = luminance(fg_rgb), luminance(bg_rgb)
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)


surface = hex_to_srgb(SURFACE)
text = hex_to_srgb(TEXT)
accent = hex_to_srgb(ACCENT)

pairs = [
    ("Texto completo sobre superficie (etiqueta encendida / panel)", text, surface, 4.5),
    ("Etiqueta en reposo: text 76% + surface 24% (oklch) sobre superficie", mix_oklch(TEXT, 76, SURFACE, 24), surface, 4.5),
    ("Etiqueta deshabilitada: text 56% + surface 44% (oklch) sobre superficie", mix_oklch(TEXT, 56, SURFACE, 44), surface, 4.5),
    ("Meta del panel: text 72% + surface 28% (oklch) sobre superficie", mix_oklch(TEXT, 72, SURFACE, 28), surface, 4.5),
    ("Acento (barra de foco / anillo de foco) sobre superficie", accent, surface, 3.0),
    ("Texto sobre el charco de luz (acento 32% sobre superficie)", text, composite(accent, 0.32, surface), 4.5),
    ("Texto de superficie sobre selección (acento)", surface, accent, 4.5),
]
pair_ok = True
print(f"{'Pair':<76} {'ratio':>7} {'min':>5}  result")
for name, fg, bg, minimum in pairs:
    r = ratio(fg, bg)
    ok = r >= minimum
    pair_ok = pair_ok and ok
    print(f"{name:<76} {r:6.2f}:1 {minimum:5.1f}  {'PASS' if ok else 'FAIL'}")

pool = composite(accent, 0.32, surface)
r_focus_pool = ratio(accent, pool)
print(f"{'Anillo de foco (acento) sobre charco de luz (acento 32% sobre superficie)':<76} {r_focus_pool:6.2f}:1 {3.0:5.1f}  {'PASS' if r_focus_pool >= 3 else 'FAIL'}")
print("\nAll demo-palette pairs pass:", pair_ok and r_focus_pool >= 3)
