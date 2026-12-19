# m2clinic.ru — "Mobile navigation": a numbered full-screen menu that replaces the page, with a gold call button and a booking sheet one tap away

> **Draft, a component card.** The component is the phone navigation of a dental clinic's site (Russian and English). Its behaviour was read from the Awwwards element video "Mobile navigation" (7.6 s, 24 frames at 2 fps; not republished) and from the teardown's own 390px capture of the open menu (`menu-390.png`, 2026-12-19). **The menu was not opened by hand beyond that capture**; the booking form's submission and validation were not tried. The element page is Awwwards' showcase; the host site's own award was not checked.

- **id:** `site-m2-mobile-nav` · **kind:** site (a component inside a site) · **url:** https://m2clinic.ru · **captured:** 2026-12-19
- **surface:** component (a mobile navigation and its booking sheet) · **axes:** dark luxury with a copper-gold accent · realism 2 · One stage · an overlay menu and a bottom sheet over the page
- **tech seen:** GSAP, ScrollTrigger, Lenis, React, three.js with react-three-fiber (bundle), Draco / KTX2 / GLTF · one WebGL2 canvas (a 3D tooth)

## Mechanism (draft)
At 390px the header holds a language switch, a round gold call button and a burger; the burger opens a menu that replaces the whole page with six numbered links, the clinic's phone number and address, and a booking sheet is one tap away (what opens it is not visible in the frames: the round call button or a booking button).

## What the component does (video frames and capture, in order)
1. **Header (closed):** the clinic mark at left; "RU | EN" (the active language in gold), a round copper-gold phone button, then the burger. The page behind is the hero (a lit 3D tooth on a plinth).
2. **Menu open:** the burger becomes a ✕ inside a thin ring; the page behind is covered by a flat black layer. A small "Close menu ×" sits right-aligned under the header. Six items in a large light sans with a small gold numeral at the left and a hairline under each: `01 Specialties · 02 Doctors · 03 Prices · 04 For patients · 05 About the clinic · 06 Contacts` (in the Russian capture: Направления · Врачи · Цены · Пациентам · О клинике · Контакты). At the bottom: the phone `+7 925 041 15 55` in large type and the address in small grey.
3. **Booking sheet:** a dark sheet appears over the page (the trigger is not visible in the frames): "QUICK BOOKING", "Book a consultation", a short line, fields Name / Phone (+7 prefix) / Speciality (optional select), a consent checkbox with a policy link, and a wide gold "Send request" button; a ✕ closes it. The name field shows a focus ring in cream.
4. **Closed again:** the video then shows the page content (the clinic's specialties and prices) under the header, and loops through menu → sheet → page; whether the scroll position is restored was not checked.

## Layout and what carries it
- Fixed: `nav.nav` (1440×80 on desktop), `div.scroll-atmosphere` (1440×900, the tinted backdrop), a skip link and an accessibility trigger. Breakpoint 520px; the burger is `button.nav__burger`.
- Navigation items on desktop: Направления, Врачи, Цены, Пациентам, О клинике, Контакты, EN, Записаться; at 390px the same list becomes the numbered menu.
- A cookie banner (three buttons: only necessary / customise / accept all) was open over the lower edge in the 390px capture.

## Type, colour, material
- Manrope 17–18px for text, Geist 37px for headings; the menu items are large (about 28–34px) light weights. Sizes in use: 288, 75.6, 72, 64, 56, 54.7, 46, 37, 36, 31.7, 28px.
- Text colours (by volume): `#c9bca8` sand, `#efe9de` cream, `#b5845a` copper-gold, `#fbf7ee`. Backgrounds are near-black.
- Reading: matte black with one metallic accent; the gold is used only for the call button, numerals, active language and the primary button, never for body.

## How it is made
80 requests, 7.4 MB: three tooth models (.glb), four short videos, Script 22/445 KB, Fetch 9/2.9 MB. The menu itself is plain DOM and CSS; the 3D tooth is the page's own showpiece and not part of the component. A person without Blender reaches the component with a fixed overlay `div`, a numbered list, a bottom sheet with a form (whether the page behind is scroll-locked was not checked).

## Motion and interaction
- The page's easings: `cubic-bezier(0.16, 1, 0.3, 1)` ×26 (entrances), `ease-out` ×23, `cubic-bezier(0.4, 0, 0.2, 1)` ×12; `voxFadeUp 0.76s` entrances; 22 @keyframes (including `nav-phone-pulse`, the call button's pulse).
- Listeners include `wheel` ×10, `pointerdown` ×9. Reduced motion: 8 animations still run.
- **Keyboard:** a skip link and an accessibility trigger exist; menu focus handling not tested.

## Take / do not take
- **Take:** a menu that is a page of its own (numbered, large, hairline-separated) instead of a drawer; the primary conversion (the call button) kept in the header next to the burger so the menu does not hide it; phone and address *inside* the menu as the last thing before the edge of the screen; one metallic accent used only for what can be pressed or what is selected; a booking sheet that opens over the page.
- **Do not take:** the clinic's name, numerals and copy, the tooth, the copper-gold and sand palette, the Russian text.

## Known weaknesses (measured)
- LCP 1,488ms · CLS 0 · long tasks 4 (longest 175ms).
- No-JS: 5,601 characters and an h1. Reduced motion: 8 animations still run.
- Accessibility basics: h1×1 · links and buttons without a name 0 · skip link yes · landmarks nav, main, footer. The video shows the form with a visible focus ring; the menu's focus trap was not tested.
- Cookie banner covers the lower menu items in the capture (phone number partly hidden).
- Not measured: the desktop nav at 1440px as a component, the form's validation, the menu's open/close timing.
