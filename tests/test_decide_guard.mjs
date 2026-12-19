// Mechanism guard tests for skills/awwwards-taste/scripts/decide.mjs.
// Spawns the real CLI with --kind direction --payload tmp.json. Invalid payloads exit 2
// before listen(); accepted mechanisms are checked by tripping a later pre-listen check
// (missing `type`), and one fully valid payload is allowed to reach server start with a
// short --timeout (it exits 3 "still waiting" on its own, no server is left running).
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { assert, DECIDE, main, ROOT, runNode, withTemp } from "./lib.mjs";

const PALETTE = ["#1b1a17", { hex: "#e8c26a", role: "accent" }, "#f3f1ec"];
const TYPE = "Display serif + a mono for labels";

function payload(mechanismA, { type = TYPE } = {}) {
  return {
    title: "Elige una dirección",
    lang: "es",
    options: [
      { id: "a", label: "Patio de secado", thesis: "Una frase llana.", mechanism: mechanismA, palette: PALETTE, type },
      { id: "b", label: "Mesa de taller", thesis: "Otra frase llana.", mechanism: "the queue becomes a bench you rearrange by hand", palette: PALETTE, type: TYPE },
    ],
  };
}

// Every token the guard actually claims (LOOK_WORDS in decide.mjs).
const REJECT_TOKENS = [
  // Spanish + English colours
  "rojo", "roja", "rojos", "rojas", "azul", "azules", "amarillo", "amarilla", "morado", "morada",
  "violeta", "dorado", "dorada", "plateado", "plateada", "turquesa", "carmesí", "carmesi", "escarlata",
  "blue", "yellow", "purple", "violet", "golden", "silver", "crimson", "scarlet", "teal", "pink",
  // Materials
  "esmalte", "enamel", "lacado", "lacquer", "vidrio", "glass", "acero", "steel", "cobre", "copper",
  "bronce", "bronze", "latón", "laton", "brass", "cuero", "leather", "madera", "wood", "mármol", "marmol",
  "marble", "cerámica", "ceramica", "ceramic", "terciopelo", "velvet", "neón", "neon", "cromo", "chrome",
  "metal", "metálico", "metálica", "metálicos", "metálicas", "metallic", "brillo", "glossy", "matte",
];

async function runDecide(file, body) {
  await writeFile(file, JSON.stringify(body));
  return runNode([DECIDE, "--kind", "direction", "--payload", file, "--no-open", "--timeout", "5", "--out", join(join(file, ".."), "should-not-be-written.json")], { timeout: 5000 });
}

await withTemp("decide-guard-", async (dir) => {
  const file = join(dir, "payload.json");

  await main("rejected colour/material tokens", async () => {
    for (const token of REJECT_TOKENS) {
      const r = await runDecide(file, payload(`la interfaz usa ${token} como gesto`));
      assert(r.status === 2, `token "${token}": expected exit 2, got ${r.status}; stderr=${r.stderr}`);
      assert(r.stderr.includes('option "a": the mechanism names a look'), `token "${token}": missing mechanism error; stderr=${r.stderr}`);
      assert(/HINT: rewrite option "a"\.mechanism as an action/.test(r.stderr), `token "${token}": missing HINT; stderr=${r.stderr}`);
      assert(r.stderr.toLowerCase().includes(token.toLowerCase()), `token "${token}": error should name the matched word; stderr=${r.stderr}`);
      assert(!r.stdout.includes("decision page:"), `token "${token}": must exit before server listen`);
    }
  });

  await main("rejected case/accent/phrase variants", async () => {
    const cases = [
      { mech: "un panel rojo que respira", word: "rojo" },
      { mech: "el botón AZUL avanza", word: "AZUL" },
      { mech: "la portada es de MADERA", word: "MADERA" },
      { mech: "paneles de Glass templado", word: "Glass" },
      { mech: "un borde de MÁRMOL", word: "MÁRMOL" },
      { mech: "una luz de Neón parpadea", word: "Neón" },
      { mech: "el marco es de cobre", word: "cobre" },
      { mech: "una capa de vidrio", word: "vidrio" },
      { mech: "un acento dorado", word: "dorado" },
    ];
    for (const c of cases) {
      const r = await runDecide(file, payload(c.mech));
      assert(r.status === 2, `"${c.mech}": expected exit 2, got ${r.status}; stderr=${r.stderr}`);
      assert(r.stderr.includes("the mechanism names a look"), `"${c.mech}": missing look error; stderr=${r.stderr}`);
      assert(r.stderr.includes(c.word), `"${c.mech}": expected matched word "${c.word}"; stderr=${r.stderr}`);
      assert(r.stderr.includes("HINT:"), `"${c.mech}": missing HINT`);
    }
  });

  // Mechanisms that must pass the mechanism guard. Each payload omits `type` on option "a":
  // decide.mjs checks palette -> mechanism -> type in that order, so the type error proves the
  // guard ran on this mechanism and did not trigger, while still exiting before listen().
  await main("accepted mechanisms do not trigger the look guard", async () => {
    const accepted = [
      "la red de tostadores… café verde",
      "la red conecta cada parada",
      "el café verde se mueve entre tarjetas",
      "el negro guía la mirada",
      "el sello naranja marca cada elección",
      "the queue becomes a bench you rearrange by hand",
      "las tarjetas se apilan y se abren al tocarlas",
      "cada respuesta reordena el muro en tiempo real",
      "los azulejos se reordenan en vivo",
      "el metalenguaje cambia con cada clic",
    ];
    for (const mech of accepted) {
      const r = await runDecide(file, payload(mech, { type: "" }));
      assert(r.status === 2, `accepted "${mech}": expected exit 2 from later type check, got ${r.status}; stderr=${r.stderr}`);
      assert(r.stderr.includes('add a "type" line'), `accepted "${mech}": expected type error, got stderr=${r.stderr}`);
      assert(!r.stderr.includes("the mechanism names a look"), `accepted "${mech}": mechanism guard wrongly fired; stderr=${r.stderr}`);
      assert(!r.stderr.includes("HINT: rewrite option"), `accepted "${mech}": look HINT wrongly fired; stderr=${r.stderr}`);
      assert(!r.stdout.includes("decision page:"), `accepted "${mech}": exited before server listen as expected`);
    }
  });

  await main("fully valid payload passes validation to server start", async () => {
    const body = payload("la red de tostadores… café verde; el sello naranja y el negro guían el orden");
    body.options[1].mechanism = "the queue becomes a bench you rearrange by hand";
    await writeFile(file, JSON.stringify(body));
    const out = join(dir, "decision-direction.json");
    const r = runNode([DECIDE, "--kind", "direction", "--payload", file, "--no-open", "--timeout", "0.5", "--out", out], { timeout: 5000 });
    assert(r.status === 3, `valid payload: expected exit 3 (still waiting), got ${r.status}; stdout=${r.stdout} stderr=${r.stderr}`);
    assert(/decision page: http:\/\/127\.0\.0\.1:\d+\/\?t=[0-9a-f]+/.test(r.stdout), `valid payload: no decision page URL; stdout=${r.stdout}`);
    assert(r.stdout.includes("STILL WAITING"), `valid payload: expected timeout message; stdout=${r.stdout}`);
    assert(!r.stderr.includes("names a look"), `valid payload: mechanism guard fired; stderr=${r.stderr}`);
  });
});
