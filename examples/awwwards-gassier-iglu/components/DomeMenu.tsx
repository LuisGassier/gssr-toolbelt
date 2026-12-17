"use client";

import { useRef } from "react";
import { chapters } from "@/lib/content";

/** Iglú en corte: una hilada por capítulo. El director las enciende con el scroll. */
const courses = [
  "M2 30h9l.6-4H3Z M12.5 30h19v-4h-18.6Z M33 30h9l-1-4h-7.5Z",
  "M3.3 24.6h14l.3-4H5Z M19 24.6h21.7l-1.7-4H19Z",
  "M5.6 19.2h8.6l1.2-4H8.3Z M15.8 19.2h12.4v-4H16.4Z M29.8 19.2h8.6l-2.7-4h-6.4Z",
  "M9.3 13.8h12l.2-4h-8.4Z M23 13.8h11.7l-3.9-4H23Z",
  "M14.6 8.4h14.8l-4-3h-6.8Z",
];

export default function DomeMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="dome" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <svg viewBox="0 0 44 32" aria-hidden="true">
          {courses.map((d, i) => <path key={d} d={d} data-course={i} />)}
          <path d="m22 0 3 1.7v2.2h-6V1.7Z" data-course={5} />
        </svg>
        <span><span className="sr">Capítulos. Estás en: </span><b data-chapter>Inicio</b></span>
      </button>
      <dialog ref={dialog} className="menu" aria-label="Capítulos" onClick={(e) => (e.target as HTMLElement).closest("a, .close") && dialog.current?.close()}>
        <ul>
          {[...chapters].reverse().map((c, i) => (
            <li key={c.id} style={{ "--w": `${34 + (i * 66) / (chapters.length - 1)}%` } as React.CSSProperties}>
              <a href={`#${c.id}`}>{c.label}</a>
            </li>
          ))}
        </ul>
        <button type="button" className="close">Cerrar</button>
      </dialog>
    </>
  );
}
