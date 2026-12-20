// Tests for scripts/corpus.py: every prompt gets a manifest row automatically, a sync is idempotent and never loses
// curated knowledge (fit, read, notes) or rows for files that disappeared, recipes are linked by source.prompt,
// drafts never carry URLs, and `check` rejects a recipe that contains one.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, assert, main, skip, withTemp } from "./lib.mjs";

const CORPUS = join(ROOT, "scripts/corpus.py");
const PY = process.env.PYTHON || "python3";

const LOOPER = `# Looper hero\nBuild a hero. <video autoplay muted loop playsinline src="https://cdn.example.com/hero.mp4"></video>\nNav links hover hover hover. Reduced motion: no change.\n`;
const FILM = `# Film story\nDecode every frame with mp4box in a worker and VideoDecoder. Lenis smooth scroll. ${"Scroll drives the film. ".repeat(8)}\n`
  + `Clip A https://cdn.example.com/a.mp4 and B https://cdn.example.com/b.mp4. Still https://images.higgs.ai/?default=1&url=https%3A%2F%2Fcdn.example.com%2Fp.png&w=1920\n`
  + `## 1. Assets\n## 2. Fonts\n## 12. Acceptance checklist\nprefers-reduced-motion handled. min(100vw / 1440, 100vh / 810)\n`;
const SLIDER = `# Slider\nThe wheel steps one slide. ${"wheel wheel ".repeat(3)} Autoplay every 4 s, autoplay stops on input, autoplay resumes. Drag and swipe and drag again.\n`;
const FIT = `| Prompt | Words | Read | Family | v1.1 | needs |\n| --- | --- | --- | --- | --- | --- |\n| film | 100 | full | timeline | +PARAM | a thing |\n| slider (x) | 50 | skim | set | BREAKS | other |\n`;

const run = (dir, args) => {
  const r = spawnSync(PY, [CORPUS, ...args, "--prompts", join(dir, "lib"), "--recipes", join(dir, "rec"), "--manifest", join(dir, "m/corpus.json"), "--fit-test", join(dir, "fit.md")],
    { encoding: "utf8", timeout: 60000 });
  return { status: r.status, out: r.stdout + r.stderr };
};
const manifest = (dir) => JSON.parse(readFileSync(join(dir, "m/corpus.json"), "utf8"));
const row = (dir, id) => manifest(dir).prompts.find((p) => p.id === id);

await main("corpus", async () => {
  if (spawnSync(PY, ["--version"]).status !== 0) skip("python3 not found");

  await withTemp("corpus-", async (dir) => {
    mkdirSync(join(dir, "lib")); mkdirSync(join(dir, "rec"));
    writeFileSync(join(dir, "lib/ms-prompt-looper.md"), LOOPER);
    writeFileSync(join(dir, "lib/ms-prompt-film.md"), FILM);
    writeFileSync(join(dir, "lib/ms-prompt-slider.md"), SLIDER);
    writeFileSync(join(dir, "fit.md"), FIT);

    // 1) sync: every prompt gets a row with signals, a guess and a status; known verdicts are seeded
    let r = run(dir, ["sync"]);
    assert(r.status === 0, "sync failed:\n" + r.out);
    assert(manifest(dir).prompts.length === 3, "one row per prompt");
    const looper = row(dir, "looper"), film = row(dir, "film"), slider = row(dir, "slider");
    assert(looper.guess.tier === "static" && looper.guess.carrier === "looping-video", "a looping video with no state words is static: " + JSON.stringify(looper.guess));
    assert(film.guess.carrier === "decoded-film" && film.guess.driver.includes("scroll") && film.guess.family === "timeline", "film guess: " + JSON.stringify(film.guess));
    assert(slider.guess.family === "set" && slider.guess.driver.includes("wheel-step"), "slider guess: " + JSON.stringify(slider.guess));
    assert(film.signals.media.clip === 2 && film.signals.media.image === 1, "media counts dedupe the proxy: " + JSON.stringify(film.signals.media));
    assert(film.signals.flags.acceptance && film.signals.flags.reduced_motion && JSON.stringify(film.signals.frame) === "[1440,810]", "flags and frame");
    assert(!readFileSync(join(dir, "m/corpus.json"), "utf8").includes("http"), "the manifest must never store a URL");
    assert(film.fit === "+PARAM" && film.fit_schema === "v1.1" && film.read === "full", "seeded from fit-test.md: " + JSON.stringify([film.fit, film.fit_schema, film.read]));
    assert(row(dir, "slider").fit === "BREAKS", "the alias in a cell (slider (x)) must still match");
    assert(looper.status === "raw-only", "no recipe yet");

    // 2) idempotent
    const first = readFileSync(join(dir, "m/corpus.json"), "utf8");
    run(dir, ["sync"]);
    assert(readFileSync(join(dir, "m/corpus.json"), "utf8") === first, "a second sync must not change the manifest");

    // 3) curated knowledge survives, a changed prompt is flagged, a deleted file keeps its row
    r = run(dir, ["set", "film", "--fit", "FITS", "--read", "full", "--note", "checked by hand"]);
    assert(r.status === 0 && /fit=FITS \(v2\)/.test(r.out), "set failed:\n" + r.out);
    writeFileSync(join(dir, "lib/ms-prompt-film.md"), FILM + "\nAn added line.\n");
    r = run(dir, ["sync"]);
    assert(/changed: film/.test(r.out), "a changed prompt must be reported:\n" + r.out);
    assert(row(dir, "film").note === "checked by hand" && row(dir, "film").fit === "FITS", "curated fields must survive a sync");
    assert(row(dir, "film").stale_curation === true && row(dir, "film").prev_sha256, "curation of a changed prompt must be marked stale");
    rmSync(join(dir, "lib/ms-prompt-slider.md"));
    r = run(dir, ["sync"]);
    assert(row(dir, "slider")?.missing === true && /file missing: slider/.test(r.out), "a deleted file keeps its row, marked missing:\n" + r.out);

    // 4) a recipe links by source.prompt; a recipe with a URL is an integrity error
    const recipe = { id: "film", source: { prompt: "ms-prompt-film.md", card: "site-x.md" }, tier: "interactive", acts: [{ family: "timeline", carrier: "decoded-film", driver: ["scroll"] }] };
    writeFileSync(join(dir, "rec/film.recipe.json"), JSON.stringify(recipe));
    r = run(dir, ["sync"]);
    assert(row(dir, "film").status === "recipe" && row(dir, "film").recipe === "film" && row(dir, "film").card === "site-x.md", "recipe link");
    assert(!/\b film \b.*no recipe/.test(r.out) && /1 with a recipe/.test(r.out), "report counts the recipe:\n" + r.out);
    run(dir, ["sync"]);
    r = run(dir, ["check"]);
    assert(r.status === 0, "a clean corpus must pass check:\n" + r.out);
    writeFileSync(join(dir, "rec/film.recipe.json"), JSON.stringify({ ...recipe, premise: "see https://cdn.example.com/a.mp4" }));
    r = run(dir, ["check"]);
    assert(r.status === 1 && /contains a URL/.test(r.out), "a URL in a recipe must fail check:\n" + r.out);
    writeFileSync(join(dir, "rec/film.recipe.json"), JSON.stringify({ ...recipe, source: { prompt: "ms-prompt-ghost.md" } }));
    r = run(dir, ["check"]);
    assert(r.status === 1 && /neither a prompt file here nor a manifest row/.test(r.out), "a recipe pointing at nothing must fail check:\n" + r.out);
    rmSync(join(dir, "rec/film.recipe.json"));

    // 5) a new prompt is a warning until synced, never an error
    writeFileSync(join(dir, "lib/ms-prompt-late.md"), LOOPER);
    r = run(dir, ["check"]);
    assert(r.status === 0 && /late.*not in the manifest/.test(r.out.replace("ms-prompt-", "")), "an unsynced prompt is a warning:\n" + r.out);

    // 6) draft: mechanical facts only, no URLs, TODO everywhere else, no overwrite
    r = run(dir, ["draft", "film"]);
    assert(r.status === 0, "draft failed:\n" + r.out);
    const df = join(dir, "m/drafts/film.draft.json");
    const txt = readFileSync(df, "utf8"), d = JSON.parse(txt);
    assert(!/https?:/.test(txt), "a draft must not carry URLs");
    assert(d.acceptance === "present" && JSON.stringify(d.frame.design) === "[1440,810]" && d._media_inventory.clip === 2, "mechanical facts are filled: " + JSON.stringify([d.acceptance, d.frame, d._media_inventory]));
    assert(/TODO/.test(d.premise) && d._outline.includes("2. Fonts"), "the rest stays TODO, with an outline");
    r = run(dir, ["draft", "film"]);
    assert(r.status === 2 && /already exists/.test(r.out), "draft must not overwrite without --force");
    assert(run(dir, ["draft", "nope"]).status === 2, "an unknown id must exit 2");
  });

  // 7) the real repo: nothing in the shipped recipes links out, and every recipe's prompt is accounted for
  if (existsSync(join(ROOT, "skills/awwwards-taste/references/library"))) {
    const r = spawnSync(PY, [CORPUS, "check"], { encoding: "utf8", cwd: ROOT, timeout: 60000 });
    assert(r.status === 0, "the real corpus must pass check:\n" + r.stdout + r.stderr);
  }
});
