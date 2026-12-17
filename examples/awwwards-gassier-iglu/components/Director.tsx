"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { chapters, projects, steps } from "@/lib/content";
import type { World } from "@/scene/world";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Lee el scroll nativo una vez por cuadro y lo reparte: a la escena 3D y a las clases del DOM. */
export default function Director() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("cine")) return;

    const lenis = new Lenis({ anchors: true, lerp: 0.11, autoRaf: false });
    const acts = [...document.querySelectorAll<HTMLElement>("[data-act]")];
    const dots = [...document.querySelectorAll<HTMLButtonElement>("[data-project]")];
    const courses = [...document.querySelectorAll<SVGPathElement>("[data-course]")];
    const chapterName = document.querySelector<HTMLElement>("[data-chapter]");
    const track = document.querySelector<HTMLElement>(".packs .track");
    const packs = document.querySelector<HTMLElement>(".packs");
    const wide = window.matchMedia("(min-width: 900px)");

    let world: World | null = null;
    let raf = 0, last = performance.now(), keystone = 0, disposed = false, travel = 0;
    let tops: number[] = [], heights: number[] = [], vh = window.innerHeight, total = 1;
    const state: Record<string, number> = {};

    const measure = () => {
      vh = window.innerHeight;
      if (track && packs) {
        travel = wide.matches ? Math.max(0, track.scrollWidth - window.innerWidth) : 0;
        packs.style.height = travel ? `${vh + travel}px` : "";
      }
      tops = acts.map((a) => a.offsetTop);
      heights = acts.map((a) => a.offsetHeight);
      total = Math.max(1, root.scrollHeight - vh);
      world?.resize();
    };

    const mark = (key: string, section: number, index: number) => {
      if (state[key] === index) return;
      state[key] = index;
      acts[section].querySelectorAll<HTMLElement>("[data-i]").forEach((el) => {
        const i = Number(el.dataset.i);
        el.classList.toggle("on", i === index);
        el.classList.toggle("done", i < index);
      });
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      lenis.raf(now);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (document.hidden) return;
      const y = window.scrollY;

      let act = 0;
      for (let i = 0; i < tops.length; i++) if (y >= tops[i] - 1) act = i;
      const span = heights[act] - vh;
      const sticky = span > 4;
      const p = sticky ? clamp((y - tops[act]) / span) : act === 6 ? 1 : 0;
      const t = act < acts.length - 1 ? clamp((y - (tops[act] + Math.max(span, 0))) / Math.min(vh, heights[act])) : 0;
      // las superficies opacas tapan el canvas: ahí no se dibuja
      const covered = y >= tops[4] && y + vh <= tops[6];

      // cada acto calcula su estado con su propio avance: al volver o saltar nunca queda el anterior
      const along = (i: number) => clamp((y - tops[i]) / Math.max(1, heights[i] - vh));
      const s = along(1) * 3;
      mark("frozen", 1, Math.min(2, Math.floor(s + 0.08)));
      acts[1].classList.toggle("thawed", s - state.frozen > 0.4);
      mark("build", 2, Math.min(steps.length - 1, Math.floor(clamp((along(2) - 0.03) / 0.9) * steps.length)));
      const project = Math.round(along(3) * (projects.length - 1));
      if (state.inside !== project) dots.forEach((d, k) => d.setAttribute("aria-current", String(k === project)));
      mark("inside", 3, project);
      if (track) track.style.transform = travel ? `translate3d(${-clamp((y - tops[5]) / travel) * travel}px,0,0)` : "";

      const chapter = t > 0.5 && act < acts.length - 1 ? act + 1 : act;
      if (state.chapter !== chapter) {
        state.chapter = chapter;
        if (chapterName) chapterName.textContent = chapters[chapter].label;
        document.body.dataset.chapter = chapters[chapter].id;
      }
      const lit = Math.round(clamp(y / total) * 6);
      if (state.lit !== lit) {
        state.lit = lit;
        courses.forEach((c) => c.classList.toggle("lit", Number(c.dataset.course) < lit));
      }

      if (world && !covered) world.render({ act, p, t, keystone, covered: false }, now / 1000, dt);
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      world?.pointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    const onKey = (e: Event) => (keystone = (e as CustomEvent<number>).detail);
    const onDot = (e: Event) => {
      const i = Number((e.currentTarget as HTMLElement).dataset.project);
      lenis.scrollTo(tops[3] + (i / (projects.length - 1)) * (heights[3] - vh));
    };
    const observer = new ResizeObserver(measure);

    measure();
    observer.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("iglu:keystone", onKey);
    dots.forEach((d) => d.addEventListener("click", onDot));
    raf = requestAnimationFrame(tick);

    (async () => {
      try {
        const family = getComputedStyle(root).getPropertyValue("--font-display").trim() || "sans-serif";
        await document.fonts.load(`700 100px ${family}`).catch(() => null);
        const { createWorld } = await import("@/scene/world");
        if (disposed || !canvas.current) return;
        const low = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 800;
        world = createWorld(canvas.current, { low, font: family });
        canvas.current.addEventListener("webglcontextlost", fail);
        requestAnimationFrame(() => root.classList.add("ready"));
      } catch (error) {
        console.warn("La escena 3D no pudo iniciar; la página sigue en modo estático.", error);
        fail();
      }
    })();

    function fail() {
      cancelAnimationFrame(raf);
      lenis.destroy();
      world = null;
      if (track) track.style.transform = "";
      if (packs) packs.style.height = "";
      root.classList.remove("cine", "ready");
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      lenis.destroy();
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("iglu:keystone", onKey);
      dots.forEach((d) => d.removeEventListener("click", onDot));
      canvas.current?.removeEventListener("webglcontextlost", fail);
      world?.dispose();
    };
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
