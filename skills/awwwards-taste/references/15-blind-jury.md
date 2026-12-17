# Blind jury

The builder cannot score its own work: it remembers the intention and sees that. The jury is a
reviewer that has only the pictures.

## Preparing the round (builder)

1. For a hero round, capture at least 3 **live, awarded** sites (Awwwards Site of the Day or
   Honorable Mention, same ambition, current or previous year) at the same viewport as your
   build, first viewport, after their loader finishes. Record URL and date in `design.md`.
   Captures are for comparison only: never copy their layout or assets.
2. `gate.py jury-pack --round hero --build hero.png --ref r1.png --ref r2.png --ref r3.png`

   Remove award badges and cookie walls from the page itself before capturing; painting over
   them damages the reference and tilts the comparison your way. Decide the rule for which sites
   enter before looking at your own result, and do not swap references between rounds.

   Copy the pack to a folder with a neutral name outside the project: a reviewer that can see the
   project name is not blind.
3. Start a reviewer with **fresh context** (a subagent that does not inherit the conversation,
   or another person). Give it the pack folder, the prompt below and nothing else: no
   `design.md`, no state file, no explanation, no hint which one is yours.

No subagent and no person available: review it yourself, record `--reviewer self`, and report
the hero as unverified. The ship gate stays blocked by design.

## Judge journeys, not covers

For any site meant to scroll, capture frames for your build and for each reference (ref 16),
tile each into one sheet and pack the sheets. Add to the prompt: "Each image is a filmstrip of
one site being scrolled, left to right, top to bottom. Also judge the daring of the idea, how
one state turns into the next, and how much of the strip is just a page moving up."

## Reviewer prompt (give verbatim)

> You are on a web design award jury. The folder has screenshots of first viewports, named by
> letter. Open every image. You do not know who made them and you must not guess.
>
> Rank all of them from best to worst as if only one could be awarded. No ties.
>
> Judge: (1) is there one clear idea you could describe tomorrow; (2) quality of the focal
> image: material, light, depth, finish; (3) typography: hierarchy, craft, relation to the
> image; (4) composition; (5) would you believe a studio was paid for this.
>
> For every image list the concrete things that make it look cheap, templated or generated,
> pointing at the place ("every ice block has the same orange rim"), never adjectives alone.
> An empty list is allowed only if you found none.
>
> Write only this JSON to `verdict.json`:
> `{"ranking": ["B","A","D","C"], "tells": {"A": ["…"], "B": ["…"]}}`

## Using the verdict (builder)

`gate.py jury-record --round hero --verdict verdict.json --reviewer subagent` prints the
position and the tells for your build. Fix the tells about the focal image first; polishing
details of a weak image does not move a ranking. Use a new reviewer for the next round.

**How blind it really is.** A subagent usually inherits the repository context (folder names,
git status). A separate process started in a neutral folder, with read-only access, avoids that:

```bash
cd /tmp/neutral-folder && claude -p "<reviewer prompt>" --allowedTools Read --strict-mcp-config
```

It may still know the account's name or email. Ask it to report any context it had
(`"context_seen"`), say so in the handoff, and use a person who does not know the brand when the
decision matters. One verdict is noisy: the same images can move a place between two reviewers,
so record the harsher one.

Ranking above one awarded site is evidence the hero is competitive, not that the site is
award-level. Say exactly that. Famous references may be recognised by the reviewer, which
biases in their favour.
