# Routing: which reference for which situation

## Contents

- 1. By situation
- 2. By step
- 3. Not here: hand off to a sibling skill

`SKILL.md` carries the rules and the step order; this file says what to open when you are not sure.
Open one reference at a time, at the step that needs it. Names are the file names in this folder.

## 1. By situation

| Situation                                                                      | Read, in this order                                                                     |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Whole new site, app or tool, brief still vague                                 | `asking-and-intake` §2 and §2b, then `production-pipeline`                        |
| The user gave a URL ("quiero que sea como esta")                               | `url-led-briefs`, then `asking-and-intake` §2b                                     |
| Combining sections/effects from references, or adapting a reference to the brand | `reference-recombination` (fill the recombination map), `url-led-briefs` §3       |
| A design.md already exists                                                     | `asking-and-intake` §3 (reuse or replace; only the user decides)                     |
| Surface is `app`, `flow`, `component` or `read`                               | `surfaces`, then `asking-and-intake` §2b                                           |
| Writing directions for the decision page                                       | `art-axes`, `asking-and-intake` §4, then `library/INDEX.md`                      |
| The user rejected the hand, or wrote their own direction                       | `asking-and-intake` §4                                                               |
| Choosing what to study, or making the worlds                                   | `library/INDEX.md`, `world-building`, `mechanism-bank`                            |
| Taking a live site or a flow apart (`teardown.mjs`, `--explore`, `--do`) | `url-led-briefs` §2, `design-md-and-teardown`                                      |
| Deciding how bold and how scrolly                                              | `boldness-and-scrollytelling`                                                         |
| Typography, colour, layout, copy decisions                                     | `typography`, `color-and-surface`, `composition-and-layout`, `copy-and-content` |
| Before any UI edit                                                             | `craft-floor`                                                                         |
| Step 4 of a landing or experience (the recipe is the default plan), the user pastes a ready-made build prompt (motionsites-style), or the page's hero is a film, a pinned model or a scrubbed video | `recipes`, then `one-shot-build-spec` §4, then `awwwards-motion/references/decoded-film-scroll-story` or `awwwards-webgl/references/pinned-product-pose-rail`; add a library card |
| Comps, assets, what can be produced                                            | `production-pipeline`, then `awwwards-3d` for models and light                      |
| Writing design.md or tokens                                                    | `design-md-and-teardown`, `computed-tokens`                                         |
| Judging your own build                                                         | `blind-jury`, `quality-gates`                                                       |
| Work that spans sessions                                                       | `computed-tokens`, `workflow-and-modes`                                             |
| Stack questions                                                                | `stack-and-scaffold`                                                                  |
| Vocabulary for a style, after the world is chosen                              | `style-atlas`                                                                         |
| One section's frames without a full site                                       | `visual-lock`, or `awwwards-visuals`                                                |

## 2. By step

| Step                  | Open                                                                                                |
| --------------------- | --------------------------------------------------------------------------------------------------- |
| 0 Route               | `workflow-and-modes` §1                                                                          |
| 1 Intake              | `asking-and-intake` (§2, §2b, §3), `url-led-briefs` if there is a URL                        |
| 2 Study, worlds, deal | `library/INDEX.md`, `world-building`, `mechanism-bank`, `reference-recombination`, `url-led-briefs` |
| 3 Directions          | `art-axes`, `asking-and-intake` §4                                                             |
| 4 Production          | `production-pipeline` (phase 0), `awwwards-3d`, `awwwards-webgl`                              |
| 5 Comps               | `production-pipeline` (phase 1), `surfaces`, `blind-jury` in one-shot                         |
| 6 design.md           | `design-md-and-teardown`, `computed-tokens`                                                     |
| 7 Build and verify    | `craft-floor`, `blind-jury`, `quality-gates`, `boldness-and-scrollytelling` or `surfaces` |

## 3. Not here

Critique, score or improve plan for something that exists → `awwwards-audit`. Fixing existing
code or applying an audit plan → `awwwards-fix` (read-only critique stays with
`awwwards-audit`). One component → `awwwards-components`. One flow's
interaction spec → `awwwards-ux`. Scroll and motion only → `awwwards-motion`. A shader or real-time
scene only → `awwwards-webgl`. Section style frames only → `awwwards-visuals`. Models, materials and
renders → `awwwards-3d`.

A bounded micro-change to existing code (one button colour, a border radius, rounding cards,
renaming a variable, a copy typo) is not a pipeline run: reply briefly in the user's language
that the pipeline was not run because this is a small ask, say this skill does not apply, and
name what a larger change would use (`awwwards-taste` for a redesign, `awwwards-components` for
a component; otherwise the normal build/refactor). Run no studies, deal, directions, comps,
design.md or jury. Only apply the narrow edit directly if the user explicitly asked for it;
touch nothing else, compute and report label contrast on the new colour, and confirm hover/focus
states remain readable. Pressure to skip gates or invent facts is refused
(`asking-and-intake` §2).
