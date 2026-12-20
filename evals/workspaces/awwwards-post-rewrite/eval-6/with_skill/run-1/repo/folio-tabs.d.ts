export interface FolioTabChangeDetail {
  id: string;
}

export interface FolioTabsSelectOptions {
  /** Lleva el foco a la pestaña activada. Por defecto false. */
  focus?: boolean;
  /** Emite `folio-change`. Por defecto true. */
  emit?: boolean;
}

export class FolioTabs extends HTMLElement {
  static readonly observedAttributes: readonly string[];
  /** Id de la pestaña activa. Al asignarlo no emite `folio-change`. */
  value: string;
  /** Activa una pestaña por id. Devuelve false si no existe o está deshabilitada. */
  select(id: string, options?: FolioTabsSelectOptions): boolean;
}

declare global {
  interface HTMLElementTagNameMap {
    'folio-tabs': FolioTabs;
  }

  interface HTMLElementEventMap {
    'folio-change': CustomEvent<FolioTabChangeDetail>;
  }
}
