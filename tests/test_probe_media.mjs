// Integration test for skills/awwwards-visuals/scripts/probe_media.py.
// Builds media with known truth (two chained clips, a cutout, a 4x3 sheet, a shadow-joined sheet, an
// opaque plate) and checks the measured numbers. SKIPs without ffmpeg or Pillow.
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { ROOT, assert, main, skip, withTemp } from "./lib.mjs";

const PROBE = join(ROOT, "skills/awwwards-visuals/scripts/probe_media.py");

const MAKE_IMAGES = `
import sys, json, random
from PIL import Image, ImageDraw, ImageFilter
out = sys.argv[1]
im = Image.new("RGBA", (1000, 600), (0, 0, 0, 0)); ImageDraw.Draw(im).ellipse((200, 100, 700, 400), fill=(200, 40, 40, 255)); im.save(out + "/cutout.png")
random.seed(3); truth = []
im = Image.new("RGBA", (1200, 900), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
for r in range(3):
    for c in range(4):
        w = random.randint(150, 240); h = random.randint(150, 240)
        x = c * 300 + random.randint(20, 300 - w - 20); y = r * 300 + random.randint(20, 300 - h - 20)
        d.ellipse((x, y, x + w, y + h), fill=(30 + c * 50, 80 + r * 50, 160, 255)); truth.append((x, y, w, h))
im.save(out + "/sheet.png"); json.dump(truth, open(out + "/sheet_truth.json", "w"))
st = Image.new("RGBA", (900, 600), (0, 0, 0, 0)); d = ImageDraw.Draw(st)
for i, b in enumerate([(30, 20, 250, 200), (330, 150, 560, 330), (640, 60, 860, 240), (40, 300, 260, 480), (340, 400, 570, 580), (650, 320, 870, 500)]):
    d.ellipse(b, fill=(50 * i % 255, 100, 200, 255))
sh = Image.new("RGBA", (900, 600), (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle((0, 190, 900, 215), fill=(0, 0, 0, 60))
Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(6)), st).save(out + "/shadow.png")
pl = Image.new("RGB", (800, 450), (32, 32, 32)); ImageDraw.Draw(pl).rectangle((300, 150, 500, 350), fill=(240, 200, 120)); pl.save(out + "/plate.png")
`;

function run(args) {
  const r = spawnSync(process.env.PYTHON || "python3", [PROBE, ...args], { encoding: "utf8", timeout: 120000 });
  return { status: r.status, out: r.stdout, err: r.stderr };
}
const near = (a, b, tol, what) => assert(Math.abs(a - b) <= tol, `${what}: got ${a}, wanted ${b} ± ${tol}`);

await main("probe_media", async () => {
  if (spawnSync("ffmpeg", ["-version"]).status !== 0) skip("ffmpeg not installed");
  if (spawnSync("python3", ["-c", "import PIL"]).status !== 0) skip("Pillow not installed");

  await withTemp("probe-media-", async (dir) => {
    const mk = spawnSync("python3", ["-c", MAKE_IMAGES, dir], { encoding: "utf8" });
    assert(mk.status === 0, "fixture images failed: " + mk.stderr);
    const ENC = "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p";
    const clip = (name, x) => spawnSync("ffmpeg", ["-v", "error", "-y",
      "-f", "lavfi", "-i", "color=c=0x110E09:s=1280x720:r=25:d=4", "-f", "lavfi", "-i", "color=c=0xE3B23C:s=200x100:r=25:d=4",
      "-filter_complex", `[0][1]overlay=x='${x}':y=200,${ENC}`, "-c:v", "libx264", "-g", "1000",
      "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv", "-an", join(dir, name)]);
    assert(clip("A.mp4", "100+min(t,3)*100").status === 0, "ffmpeg A failed");
    assert(clip("B.mp4", "406+min(t,3)*98").status === 0, "ffmpeg B failed");

    // --- video + chain
    let r = run([join(dir, "A.mp4"), join(dir, "B.mp4"), "--chain", "--json"]);
    assert(r.status === 0, "video probe failed: " + r.err);
    const v = JSON.parse(r.out);
    const A = v.files[0];
    assert(A.frames === 100 && A.keyframes === 1 && Math.abs(A.fps - 25) < 0.01, `video meta: ${A.frames} frames, ${A.keyframes} keyframes, ${A.fps} fps`);
    const st = A.recipe_fill.stage_colour;
    assert(st.flat && A.stage_stable, "stage should be flat and stable");
    const [sr, sg, sb] = A.frames_at[0].stage.rgb;
    near(sr, 17, 6, "stage R"); near(sg, 14, 6, "stage G"); near(sb, 9, 7, "stage B");   // lossy encode of a near-black colour
    const last = A.recipe_fill.last_frame_subject;
    near(last.centre[0], 500 / 1280, 0.006, "subject centre x"); near(last.centre[1], 250 / 720, 0.006, "subject centre y");
    near(last.width, 200 / 1280, 0.005, "subject width"); near(last.base_y, 300 / 720, 0.006, "subject base y");
    near(A.hold_from_s, 3.0, 0.25, "hold_from_s");
    const ch = v.chain[0];
    near(ch.subject_centre_shift_px[0], 6, 2, "seam drift px");
    assert(/dissolve/.test(ch.advice), "a 6 px drift should advise a dissolve: " + ch.advice);

    // --- cutout and opaque plate
    r = run([join(dir, "cutout.png"), join(dir, "plate.png"), "--json"]);
    assert(r.status === 0, "image probe failed: " + r.err);
    const [cut, plate] = JSON.parse(r.out).files;
    [0.2, 100 / 600, 0.7, 400 / 600].forEach((w, i) => near(cut.alpha_box[i], w, 0.004, "alpha box " + i));
    assert(plate.stage.hex === "#202020", "plate stage: " + plate.stage.hex);
    near(plate.subject.centre[0], 0.5, 0.004, "plate subject x"); near(plate.subject.base_y, 350 / 450, 0.006, "plate base y");

    // --- sheet, auto split, against ground truth
    r = run([join(dir, "sheet.png"), "--sheet", "--json"]);
    const sheet = JSON.parse(r.out).files[0];
    const truth = JSON.parse(spawnSync("python3", ["-c", `import json,sys;t=json.load(open(sys.argv[1]+'/sheet_truth.json'));print(json.dumps(sorted(t,key=lambda b:(b[1]//300,b[0]))))`, dir], { encoding: "utf8" }).stdout);
    assert(sheet.crops.length === 12 && sheet.grid.regular, `expected a regular 12-crop grid, got ${sheet.crops.length}`);
    sheet.crops.forEach((c, i) => {
      const t = truth[i];
      near(c.x, t[0], 2, `crop ${i} x`); near(c.y, t[1], 2, `crop ${i} y`); near(c.w, t[2] + 1, 2, `crop ${i} w`); near(c.h, t[3] + 1, 2, `crop ${i} h`);
    });

    // --- joined by a faint shadow: must not fail silently
    r = run([join(dir, "shadow.png"), "--sheet", "--json"]);
    const sh = JSON.parse(r.out).files[0];
    assert(sh.crops.length === 6, `shadow sheet should still split into 6, got ${sh.crops.length}`);
    assert((sh.warnings || []).some((w) => /joined by faint pixels/.test(w)), "expected a joined-by-shadow warning");

    // --- errors
    r = run([join(dir, "nope.mp4")]);
    assert(r.status === 2 && /file not found/.test(r.err), "missing file should exit 2");
    r = run([join(dir, "sheet.png"), "--sheet", "--grid", "banana"]);
    assert(r.status === 2, "bad --grid should exit 2");
  });
});
