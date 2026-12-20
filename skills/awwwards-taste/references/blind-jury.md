# Blind jury

## Contents

- Preparing the round (builder)
- Judge journeys and states, not covers
- Reviewer prompt (give verbatim)
- Using the verdict (builder)

The builder cannot score its own work: it remembers the intention and sees that. The jury is a
reviewer that has only the pictures.

## Preparing the round (builder)

1. For a hero or journey round, capture at least 3 **live, awarded** sites (Awwwards Site of the Day or
   Honorable Mention, same ambition, current or previous year) at the same viewport as your
   build, first viewport, after their loader finishes. Record URL and date in `design.md`.
   Captures are for comparison only: never copy their layout or assets.
   Take them with `shoot.mjs --url` (add `--sheet` for journeys): it writes each capture's origin
   next to it, and the gate refuses a reference without one or one you studied for this build.
2. `gate.py jury-pack --round hero --build hero.png --ref r1.png --ref r2.png --ref r3.png`

   Capture references with `shoot.mjs --clean`, which removes cookie walls and award badges from
   the page itself (painting over them damages the reference and tilts the comparison your way),
   and `--click-text "Enter,Yes"` for entry or age screens. Use the same frame count and
   `--wheel auto` for every site. Decide the rule for which sites enter before looking at your
   own result, and do not swap references between rounds.

   Copy the pack to a folder with a neutral name outside the project: a reviewer that can see the
   project name is not blind.
3. Start a reviewer with **fresh context** (a subagent that does not inherit the conversation,
   or another person). Give it the pack folder, the prompt below and nothing else: no
   `design.md`, no state file, no explanation, no hint which one is yours.

No subagent and no person available: review it yourself, record `--reviewer self`, and report
the hero as unverified. The ship gate stays blocked by design.

## Judge journeys and states, not covers

For an `app` or `flow` the strip is a sequence of interaction states (`surfaces`) and the round is
called `states`: `gate.py jury-pack --round states --build states.png --ref …`. Add to the prompt:
"Each image is a strip of one product in use, left to right, top to bottom. Also judge how well
empty, loading, error and success states are designed, and whether the chrome belongs to the same world."


For a `read` surface, judge typography, hierarchy, measure, reading flow and TOC/archive
navigation; a landing hero, scroll gimmick or card grid is a tell, not a boldness win (`surfaces`).

For any site meant to scroll, capture frames for your build and for each reference (`boldness-and-scrollytelling`),
tile each into one sheet and pack the sheets. Add to the prompt: "Each image is a filmstrip of
one site being scrolled, left to right, top to bottom. Also judge the daring of the idea, how
one state turns into the next, and how much of the strip is just a page moving up."

**Check non-consecutive repeated compositions before packing a journey.** Adjacent frames
looking alike is not the only failure: frames 10, 15 and 16 can share one centred composition
with only props changed. Compare every frame pair (not just neighbours) by dHash — Hamming
distance ≤ 6 flags a near-repeat, as in `visual_pack.py` — and scan the contact sheet for the
same focal composition/camera/framing. Rework formation, camera or scale so repeated frames
read as distinct states, or record why the repetition is deliberate.

## Reviewer prompt (give verbatim)

> You are on a web design award jury. The folder has screenshots of first viewports, named by
> letter. Open every image. You do not know who made them and you must not guess.
>
> Rank all of them from best to worst as if only one could be awarded. No ties.
>
> Judge: (1) is there one clear idea you could describe tomorrow; (2) quality of the focal
> image: material, light, depth, finish; (3) typography: hierarchy, craft, relation to the
> image; (4) composition; (5) would you believe a studio was paid for this; (6) originality:
> is there a real product idea here, or a category cliché / predictable costume (the
> "handmade analog" notebook on a desk, the dark neon HUD, the purple glass bento, the
> editorial newspaper)? Any style is valid — skeuomorphism, glass, dark HUD, editorial —
> when the metaphor changes how the product is organised and operated rather than only
> framing a standard layout: cover the look and ask what distinct interaction, spatial model
> or behaviour remains. (7) for product, tool or app screens: could someone use it at a glance
> at working size, or is it a staged concept shot?
>
> For every image list the concrete things that make it look cheap, templated, generated or
> a costume — style wrappers over an unchanged standard layout, arbitrary prop density,
> microtext squeezed to fit a frame, fake data chrome, recognizable AI kits used as identity
> — pointing at the place ("every ice block has the same orange rim"), never adjectives
> alone. An empty list is allowed only if you found none.
>
> Reply with only this JSON, no other text:
> `{"ranking": ["B","A","D","C"], "tells": {"A": ["…"], "B": ["…"]}, "context_seen": "anything you were told about these sites or their authors before opening the images, or 'none'"}`

## Using the verdict (builder)

`gate.py jury-record --round hero --verdict verdict.json --reviewer subagent` prints the
position and the tells for your build. Fix the tells about the focal image first; polishing
details of a weak image does not move a ranking. Use a new reviewer for the next round.

**Verify every tell against the DOM and captures before acting.** A jury cite that quotes copy
or text absent from the build (for example "AGUA DE 53°" or "Probar la experiencia") is strip
misread noise: mark it unverified, ignore it, and do not "fix" copy to match. Tells you accept
without fixing are craft debt: record each one explicitly in `design.md` (§12 decisions log /
accepted-tells debt) with its reason and in the handoff. Do not silently drop them.

**Run it as a separate process.** A subagent usually inherits the repository context (folder
names, git status), so copy the pack to a neutral folder outside the project and run there, with
read-only access. The reviewer answers on standard output; `< /dev/null` stops the command from
waiting for input:

```bash
cp -r .awwwards/jury/round-N /tmp/pack && cd /tmp/pack
claude -p "<the reviewer prompt below>" --allowedTools Read --strict-mcp-config < /dev/null > verdict.json
```

Give it the prompt, not this file: the rest of this page is instructions for the builder. If the
output has text around the JSON, keep only the JSON. It may still know the account's name or
email: read `context_seen`, say so in the handoff, and use a person who does not know the brand
when the decision matters. One verdict is noisy; the gate keeps the worst one for the same code.

Ranking in the top half against awarded sites is evidence the work is competitive, not that
the site is award-level. Say exactly that. **Finishing 1st of 4 is not an automatic pass:**
`gate.py check ship` still requires every tell resolved or explicitly accepted as craft debt;
1st of 4 only shows relative competitiveness in that round. Famous references may be
recognised by the reviewer, which biases in their favour.

**Model juries have a bias.** Reviewers from the same model family reward density, craft and
surface "warmth" and can rank a richly dressed concept first — a staged notebook-on-a-desk, a
hyper-detailed HUD, a glass composition — even when it frames a standard layout. A top-half
verdict does not prove the work is free of slop or that the idea is original. When a build
wins on styling, run the idea-survival test (`craft-floor`) yourself and check real working sizes on
operational apps. A human creative director's critique overrides a model verdict: if the
human calls it slop or costume, rework the direction — do not argue with the verdict.
