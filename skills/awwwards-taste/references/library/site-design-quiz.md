# caffe.design/quizzone — a ten-question design-news quiz where every answer is a full-screen verdict and the explanation arrives as a taped note with a video

> **Draft.** Measured facts from `teardown.mjs --deep` and from the states the new `--explore 12` found by itself (picker → episode intro → "Start the quiz" → question 1 → answer → verdict → Next → question 2; 2026-12-18). Mechanism, states and take / do-not-take are a first reading by Claude from the teardown and the 12 explore frames; the owner should review. Awwwards Honorable Mention, 2026-11-20 (seen on the awwwards.com listing, no other award checked). **Only the wrong-answer branch was seen**: the correct-answer verdict, the end screen and the XP reward were not reached.

- **id:** `site-design-quiz` · **kind:** site · **url:** https://www.caffe.design/quizzone/en · **captured:** 2026-12-18
- **surface:** flow (a quiz that replaces a "newsletter archive": answer, learn, continue) · **axes:** collage / playful graphic on a pink-and-red field with a thick black outline · realism 1–2 · One stage · a state machine of full-screen verdicts
- **tech seen:** GSAP, ScrollTrigger, Lenis (bundle) · no WebGL or canvas · custom image cursors in CSS · two languages (IT / EN) · built by an external studio, credited in the footer

## Mechanism (draft)
There is no page navigation: a single stage swaps the same few components (question cloud, four answer banners, verdict, explanation note, progress dots), so the visitor's whole task is "press an answer, read why, press Next", ten times.

## First viewport
A white graph-paper field with the lettered logo "Design Quiz" (a coral "Design" over a black burst "Quiz", with two blue question marks) and a big circular Play button; top-right an IT/EN switch, a sound toggle and "Login / Sign up"; the footer credits the studio and links the policy pages. Pressing Play opens an episode picker: a rounded red frame holding a grid of the newsletter's episodes as cards (a headline, a thumbnail, a small play button). No H1 and no nav in the DOM.

## States (found by `--explore`, in order)
1. **Picker** — a grid of episode cards inside a red frame; a bottom dock with a play control.
2. **Episode intro** — the field turns pink; the episode's video thumbnail with its title, a taped note with the headline, a "Start the quiz" pill and ten progress dots.
3. **Question** — a white cloud holds the question under a numbered burst ("1"); four torn-paper answer banners in a 2×2 grid; top-left a timer (a clock badge with a green bar that empties); bottom-centre ten progress dots, the current one enlarged; bottom-right an XP counter ("0").
4. **Verdict (wrong)** — the whole field turns red and repeats the word "WRONG!" as a giant tiled pattern; the chosen banner turns bright red and lifts; the timer bar is partly emptied.
5. **Explanation** — a rotated paper note with square corner handles ("WRONG!" in a red stamp, then the reason in one paragraph), the episode's video below it, and a "Next ›" pill; the progress dots fill one step.
6. **Question 2** — the same components with new content.

## Layout and navigation
- Fixed: `div.cq_grid_backdrop` (the graph paper), the logo pieces `div.cq_logo.index`, `img.cq_logo_design`, `img.cq_logo_quiz` and two question-mark images.
- Navigation is the flow: Play → episode → Start → answer → Next. A small back arrow returns to the previous step; the sound and language toggles stay on screen.
- Breakpoints 600 / 800 / 900px; at 1440px no menu button; no horizontal overflow. The 390px layout was not studied.
- Scroll: none (a single viewport; Lenis is loaded but the stage does not scroll).

## Type, colour, material
- GT Haptik 400/500/700 for UI (16–20px), a pixel-and-ink display face for the logo and the "WRONG!" pattern, the question set in a rounded bold sans inside the cloud.
- Colours: black and white for the field and chrome, a soft pink and a coral red for the states (not sampled), blue and green only as accents (question marks, the timer bar). The verdict recolours the entire stage.
- Radii 70px ×5, 50px ×1 · hard 3px black outlines (`box-shadow: 0 0 0 3px #000`) on every pill · no blur, no gradient.
- Cursors: custom image cursors (`--cursor`, `--pointer`, `--dragging`, `--draggable`) in CSS variables.
- Reading: sticker-and-paper collage with thick outlines; the stage colour is the feedback channel.

## How it is made
74 requests, 1.2 MB: Script 16/235 KB, XHR 18/682 KB (the questions and episode data), Image 16/132 KB, Font 3/93 KB. No 3D and no video file measured (the episode video player on the verdict screen was not inspected). A person without Blender reaches it with a small state machine, SVG/PNG stickers, CSS and GSAP; the questions probably come from the XHR calls (18 requests, 682 KB).

## Motion and interaction
- Springs written as CSS `linear(…)` easings with overshoot (peak 1.046): `all 0.7s linear(…)` ×10, `transform 1s linear(…)` ×6, `all 0.5s linear(…)`; every pop and every banner lift uses the same spring.
- Feedback motion is large: the "WRONG!" tile wall, the lifted banner, the dot filling. Ambient: 5.99% of pixels change in 1.2 s at rest; reduced motion: 4 animations still run.
- **Cursor:** drawn image cursors; "pressable" is a different cursor image, not `cursor: pointer`.
- **Keyboard:** not measured.

## Take / do not take
- **Take:** one stage for a whole flow, with the same components re-filled each step; **the verdict recolours the entire screen** (state as colour), then explains in a taped note — feedback first, reason second; a progress strip of dots that is also the memory of what happened; one spring easing reused everywhere; a stated reward (XP) with an optional login so nothing blocks the first question; two languages as a toggle, not as separate sites.
- **Do not take:** the Italian newsletter episodes and copy, the "WRONG!" taunt as it is, the logo and stickers, the pink/red palette, the credited studio's assets.

## Known weaknesses (measured)
- LCP 2,300ms · CLS 0.002 · long tasks 1 (84ms).
- No-JS: 53 characters, no h1 · reduced motion: still animating.
- Accessibility basics: h1×0 · images without alt 13 · links without a name 2 · skip link no · landmarks none; answers are `div` banners found by custom-cursor and pointer events (the teardown found them only after adding image-cursor detection), so keyboard and screen-reader use is a risk. A timed question with no stated alternative.
- Not measured: the correct-answer verdict, the end screen, the XP/login reward, the 390px state, and the keyboard path.
