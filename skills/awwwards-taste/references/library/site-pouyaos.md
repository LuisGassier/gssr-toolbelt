# pouyashahri.com — a portfolio that is a fake desktop operating system: icons, windows, start menu, terminal and a guide that offers a tour

> **Draft.** Measured facts from `teardown.mjs --deep` and from five recorded states (`shoot.mjs --steps`: open a folder, open a second window, open the start menu, open the terminal, the guided tour; 2026-12-18). Mechanism, states and take / do-not-take are a first reading by Claude from the teardown and the state strip; the owner should review. Awwwards Honorable Mention, 2026-08-07 (seen on the awwwards.com listing, no other award checked). The site does not scroll, so the scroll strip is empty (`nothing moved`): the states are the record.

- **id:** `site-pouyaos` · **kind:** site · **url:** https://pouyashahri.com · **captured:** 2026-12-18
- **surface:** app / dashboard (a personal portfolio whose whole interface is an app shell) · **axes:** desktop operating system (Windows-like, dark glass) · realism 2 · Workbench · windows that open, stack and take focus
- **tech seen:** React (runtime) · no WebGL, no canvas, no animation library · fonts are system (Segoe UI) · icons from a third-party icon CDN

## Mechanism (draft)
The page is one fixed desktop: the work, the biography, the blog and the contact details are *programs* you open from icons, a taskbar or a start menu, each in its own window, so navigating the portfolio is using an OS.

## First viewport
A full-screen dark wallpaper (the owner lit by green code, a photograph) with two columns of desktop icons on the left — This PC, Blog, Recycle Bin, Games, Music Lab, Store, Developer Lab, Memory Wall, Resume, Paint, Biography, Visitor Arts, Contact Info — a taskbar along the bottom (start button, search, task view, pinned browser/files/music/settings/terminal, a system tray with battery, volume and a live clock "6:04 PM 12/18/2026") and, top-right, a small robot mascot with a bubble "Click to start tour". No H1 and no nav in the DOM until JS runs; `nojs.png` has 1,606 characters and an h1 "Pouya Shahri". "PouyaOS Professional" sits as a watermark bottom-right.

## States (from the recorded steps)
1. Double-click **Developer Lab** → a file-explorer window "D:\Developer Lab" with a left rail (Quick access, This PC, drives) and folders for the services (web development, SEO & marketing, brand identity, workflow intelligence) and text files (resume, portfolio).
2. Double-click **Biography** → a second window over the first: a profile header with a portrait and a "Contact" button, then tabs (Overview, Full story, Process, Work, Timeline…) and long text; the taskbar now shows both windows as buttons.
3. Click the **start button** → a glass start menu: a search field, a grid of pinned apps, a "Recommended" list (recent files) and the user name with sleep/power at the bottom; a toast "PouyaOS Journal" appears bottom-right.
4. Open the **terminal** → "PouyaOS Terminal [Version 2802] … Type 'help' for available commands." with a blinking prompt.
5. A guide card appears → a card "WELCOME TO POUYAOS — I am your system guide" with steps and "Open This PC / Skip / Next".

## Layout and navigation
- Fixed: `section.poy-guide.is-desktop` (330×84, the tour prompt) and `div.taskbar.fixed` (1440×48); everything else is windows over the wallpaper.
- Navigation is the OS: icons, taskbar buttons, start menu, window controls (minimise, maximise, close), a terminal command line.
- At 390px: no menu button found; horizontal overflow no (the 390px layout was not studied by state).
- Scroll measured: no page scroll; wheel steps change 0% of pixels. Plain, nothing pinned.

## Type, colour, material
- System Segoe UI only: 12px/400 for icon labels and watermark, 14px/400 for the clock, 12px/600 for buttons. Sizes in use: 14px and 12px: this is chrome-sized type; the content windows set their own.
- Colours: near-black frame (`#0b0b0b`, `#14181fa8`, `#0f172af2`), body `#1a1a1a`, white text at several alphas (`#ffffff`, `#ffffff4d`, `#a0a0a0`), one blue accent for primary buttons, green for the terminal and the wallpaper code.
- Radii 4–6px; shadows `0 10px 28px rgba(0,0,0,.32)` for windows and an inset 1px highlight; `backdrop-filter: blur(30px) saturate(1.85)` for the start menu and the taskbar.
- Reading: a faithful Windows-11-like glass system, in the owner's own colours, used as a content container.

## How it is made
50 requests, 2.9 MB: Script 16/266 KB, Image 28/471 KB and one 2.1 MB Fetch (the site's content, loaded once). No 3D, no video, no canvas. A person without Blender reaches it with ordinary React windows (a window manager with z-order and focus), a content model per "app", and CSS glass.

## Motion and interaction
- Transitions are short and UI-like: `transform 0.15s cubic-bezier(0.4, 0, 0.2, 1)` ×14, `color/background/border 0.15s` ×14, `all 0.15s` ×13, one 0.18s ease-out entrance for the start prompt; 38 @keyframes (bounce, scale-in, slide-down, slide-left, caret-blink, pulse).
- At rest: 0.01% of pixels change in 1.2 s; rAF 0/s at idle (no render loop); reduced motion: 0 animations (calm).
- Listeners: `keydown`, `mousedown`, `pointerdown`, `pointermove` (drag), `wheel`, `scroll`.
- **Cursor:** native (pointer ×86, auto ×17); nothing is drawn in a canvas.
- **Keyboard:** the terminal takes typed commands.

## Take / do not take
- **Take:** an interface metaphor a visitor already knows, used for a different content (a portfolio as files and programs); windows as the unit of navigation, with a taskbar that shows what is open; a guide that offers a tour instead of forcing one; "recent files" as editorial curation; state persistence between windows; a static rest state (no loop) so the metaphor reads as software.
- **Do not take:** the Windows chrome and the Segoe UI look, the owner's photograph and copy, the "Recycle Bin / Games / Store" in-jokes as they are, the terminal's version string.

## Known weaknesses (measured)
- LCP 1,296ms · CLS 0.001 · long tasks 0.
- No-JS: 1,606 characters with an h1 · reduced motion: calm.
- Accessibility basics: h1×0 in the live DOM · images without alt 0 · links and buttons without a name 0 · skip link no · landmarks none (a window manager needs a role map the site does not provide).
- Overlays: the tour prompt (close control), the taskbar and a contact toast (docked to an edge) — all part of the design.
- Not measured: the other apps (Games, Store, Music Lab, Paint, Memory Wall), drag and resize of windows, and the 390px state.
