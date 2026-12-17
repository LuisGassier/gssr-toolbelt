// The tally: quantities live here, the WhatsApp message is written from them.
// +52 000 000 0000 is a sample number on purpose: nobody receives anything.
const PHONE = "520000000000";
const KEY = "altura9-pedido";
const money = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });

export function createOrder() {
  const rows = [...document.querySelectorAll(".order li")];
  const live = document.getElementById("live");
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(KEY)) ?? {}; } catch { /* private mode */ }
  const qty = Object.fromEntries(rows.map((r) => [r.dataset.item, Math.max(0, Math.min(20, saved[r.dataset.item] | 0))]));

  function paint() {
    let total = 0, count = 0;
    const lines = [];
    for (const row of rows) {
      const n = qty[row.dataset.item], price = Number(row.dataset.price);
      row.querySelector("output").textContent = n;
      total += n * price; count += n;
      if (n) lines.push(`• ${n} × ${row.dataset.name} (${money.format(n * price)})`);
    }
    document.getElementById("total").textContent = money.format(total);
    const badge = document.getElementById("count");
    badge.hidden = !count;
    badge.textContent = count;
    const text = lines.length ? `Hola Altura Nueve, quiero pedir:\n${lines.join("\n")}\nTotal sin envío: ${money.format(total)}` : "Hola Altura Nueve, quiero hacer un pedido.";
    document.getElementById("send").href = `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
    try { sessionStorage.setItem(KEY, JSON.stringify(qty)); } catch { /* private mode */ }
  }

  function change(item, delta) {
    qty[item] = Math.max(0, Math.min(item === "suscripcion" ? 1 : 20, qty[item] + delta));
    paint();
    const row = rows.find((r) => r.dataset.item === item);
    live.textContent = `${row.dataset.name}: ${qty[item]} en tu pedido.`;
  }

  for (const row of rows) for (const button of row.querySelectorAll("button")) button.addEventListener("click", () => change(row.dataset.item, Number(button.dataset.d)));
  for (const button of document.querySelectorAll("[data-add]")) {
    button.addEventListener("click", () => {
      change(button.dataset.add, 1);
      const label = (button.dataset.label ??= button.textContent);
      button.textContent = "Va en tu pedido";
      clearTimeout(button.timer);
      button.timer = setTimeout(() => (button.textContent = label), 1400);
    });
  }
  paint();
}
