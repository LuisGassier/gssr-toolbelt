"use client";

import { useState } from "react";
import { whatsappUrl } from "@/lib/content";

const types = ["Un sistema", "Automatizar algo", "Una app o web", "No sé todavía"];
const setKeystone = (value: number) => window.dispatchEvent(new CustomEvent("iglu:keystone", { detail: value }));

export default function Brief() {
  const [name, setName] = useState("");
  const [problem, setProblem] = useState("");
  const [type, setType] = useState("");
  const [errors, setErrors] = useState<{ name?: string; problem?: string }>({});
  const [sent, setSent] = useState("");

  const progress = (n: string, p: string, t: string) => {
    setSent("");
    setKeystone((n.trim() ? 0.28 : 0) + (t ? 0.22 : 0) + Math.min(p.trim().length / 40, 1) * 0.35);
  };

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = {
      name: name.trim() ? undefined : "Escribe tu nombre para saber con quién hablamos.",
      problem: problem.trim() ? undefined : "Cuéntanos en una frase qué quieres resolver.",
    };
    setErrors(next);
    if (next.name || next.problem) {
      e.currentTarget.querySelector<HTMLElement>(next.name ? "#f-name" : "#f-problem")?.focus();
      return;
    }
    const url = whatsappUrl(`Hola, soy ${name.trim()}.${type ? ` Busco: ${type.toLowerCase()}.` : ""} ${problem.trim()}`);
    setSent(url);
    setKeystone(1);
    window.open(url, "_blank", "noopener");
  }

  return (
    <form className="brief" onSubmit={submit} noValidate>
      <label htmlFor="f-name">Tu nombre</label>
      <input id="f-name" autoComplete="name" value={name} aria-invalid={!!errors.name} aria-describedby={errors.name ? "e-name" : undefined}
        onChange={(e) => { setName(e.target.value); progress(e.target.value, problem, type); }} />
      {errors.name && <p className="error" id="e-name" role="alert">{errors.name}</p>}

      <fieldset>
        <legend>¿Qué buscas? (opcional)</legend>
        {types.map((t) => (
          <label key={t}>
            <input type="radio" name="tipo" value={t} checked={type === t} onChange={() => { setType(t); progress(name, problem, t); }} />
            <span>{t}</span>
          </label>
        ))}
      </fieldset>

      <label htmlFor="f-problem">¿Qué está atorado?</label>
      <textarea id="f-problem" rows={3} value={problem} placeholder="Ejemplo: los pedidos llegan por WhatsApp y alguien los pasa a Excel." aria-invalid={!!errors.problem} aria-describedby={errors.problem ? "e-problem" : undefined}
        onChange={(e) => { setProblem(e.target.value); progress(name, e.target.value, type); }} />
      {errors.problem && <p className="error" id="e-problem" role="alert">{errors.problem}</p>}

      <button type="submit" className="btn btn-lamp">Colocar la pieza y abrir WhatsApp</button>
      <p className="hint" role="status">
        {sent ? <>La pieza está puesta. Si WhatsApp no se abrió, <a href={sent} target="_blank" rel="noreferrer">abre el chat aquí</a>.</> : "Se abre WhatsApp con tu mensaje escrito. Tú decides si lo envías."}
      </p>
    </form>
  );
}
