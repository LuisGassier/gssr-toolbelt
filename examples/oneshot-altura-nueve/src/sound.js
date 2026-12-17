// Beans against concrete and the first crack, synthesised. Off until the visitor turns it on.
export function createSound(button) {
  let ctx = null, on = false, noise = null, last = 0;
  const burst = (when, length, freq, gain) => {
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), amp = ctx.createGain();
    src.buffer = noise;
    band.type = "bandpass"; band.frequency.value = freq; band.Q.value = 1.4;
    amp.gain.setValueAtTime(gain, when);
    amp.gain.exponentialRampToValueAtTime(0.001, when + length);
    src.connect(band).connect(amp).connect(ctx.destination);
    src.start(when, Math.random() * 0.5, length);
  };
  button.addEventListener("click", () => {
    on = !on;
    button.setAttribute("aria-pressed", String(on));
    button.querySelector(".s-state").textContent = on ? "sí" : "no";
    if (on && !ctx) {
      ctx = new AudioContext();
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (on) ctx.resume(), rustle(1);
  });
  function rustle(force) {
    if (!on || ctx.currentTime - last < 0.05) return;
    last = ctx.currentTime;
    for (let i = 0; i < 5; i++) burst(ctx.currentTime + Math.random() * 0.07, 0.035, 1800 + Math.random() * 3200, 0.05 + 0.1 * force * Math.random());
  }
  return {
    rustle,
    crack() {
      if (!on) return;
      for (let i = 0; i < 16; i++) burst(ctx.currentTime + Math.random() * 1.1, 0.02, 900 + Math.random() * 1500, 0.25 + Math.random() * 0.3);
    },
  };
}
