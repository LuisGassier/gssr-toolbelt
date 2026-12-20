---
name: Decision page (awwwards-taste)
description: A contemporary horizontal gallery for comparing and choosing design proposals in light or dark.
colors:
  ground: "#eef0f2"
  surface: "#fafbfc"
  canvas: "#e1e5e9"
  ink: "#1d242b"
  muted: "#555f6a"
  rule: "#c9cfd6"
  accent: "#3049bc"
  accent-hover: "#24399b"
  on-accent: "#ffffff"
  accent-soft: "#e9edff"
  error: "#a62337"
  dark-ground: "#191d24"
  dark-surface: "#242a33"
  dark-canvas: "#303743"
  dark-ink: "#f1f3f7"
  dark-muted: "#b5bfcc"
  dark-rule: "#47515f"
  dark-accent: "#b5c2ff"
  dark-accent-hover: "#d2d9ff"
  dark-on-accent: "#172456"
  dark-accent-soft: "#303b60"
  dark-error: "#ffc1cc"
typography:
  display:
    fontFamily: "Avenir Next, Helvetica Neue, Arial, system-ui, sans-serif"
    fontSize: "clamp(30px, 3.65vw, 52px)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Avenir Next, Helvetica Neue, Arial, system-ui, sans-serif"
    fontSize: "clamp(20px, 2vw, 30px)"
    fontWeight: 600
    lineHeight: 1.13
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Helvetica Neue, Arial, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Helvetica Neue, Arial, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.5
  swatch-code:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "clamp(9px, 0.86vw, 11px)"
    fontWeight: 500
    lineHeight: 1.3
rounded:
  sheet: "14px"
  input: "9px"
  button: "8px"
  selection: "7px"
  swatch: "3px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "16px"
  gap: "clamp(16px, 1.8vw, 28px)"
  gutter: "clamp(20px, 3.5vw, 64px)"
components:
  sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
    padding: "16px"
  preview:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.button}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.button}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
    textColor: "{colors.on-accent}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "10px 16px"
  selection:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    rounded: "{rounded.selection}"
    padding: "7px 9px"
  selection-active:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.selection}"
  textarea:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.input}"
    padding: "12px 14px"
  action-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
---

# Design System: Decision page (awwwards-taste)

## Overview

**Creative North Star — Contemporary design gallery**

The page presents each proposal as a large, readable visual study. Mineral-white surfaces make the work itself the focus. Precise alignment, quiet dividers and confident typography give the comparison a deliberate editorial rhythm. The optional dark theme expresses the same hierarchy in slate tones.

The interface supports a decision through imagery, palettes and type samples. Labels and controls stay restrained so the proposals supply the visual variety.

- A single horizontal gallery with two wide proposals in view and a glimpse of the next one on desktop.
- Aligned proposal anatomy for direct comparisons, with details available on demand.
- A clear indigo selection state and a persistent confirmation bar.

## Colors

### Primary

Indigo (`#3049bc`) draws attention to the selected proposal, its confirmation action, and keyboard focus. Hover uses `#24399b`; pale indigo `#e9edff` provides a supporting interaction surface. The dark theme uses a lighter counterpart, `#b5c2ff`, with dark text.

### Neutral

Mineral ground `#eef0f2`, paper surface `#fafbfc`, and preview canvas `#e1e5e9` establish the light hierarchy. Charcoal ink `#1d242b` carries the headline and body. The muted and rule tokens support captions, boundaries and controls. Dark mode replaces these roles with the corresponding dark tokens.

Proposal colors come directly from the payload. Render them consistently in their swatches and selection summary across both themes.

## Typography

Avenir Next leads headings and proposal names with a compact, expressive rhythm. Helvetica Neue serves labels, controls and prose. The local monospace stack identifies hex values. All faces have system fallbacks, preserving the one-file offline experience.

- Display titles have a tight line height and negative tracking, with responsive size.
- Proposal titles are medium-weight, distinct from the description and field labels.
- Type specimens show a local approximation of the proposal's declared faces. Keep the supplied declaration and explanatory caption visible.

## Layout

The desktop header contains progress and the theme selector. The introduction aligns a large title with the lead, followed by gallery navigation. The gallery has one horizontal row with proportional columns and a visible portion of the next proposal when available. Two-option galleries use the full available width.

At narrower widths, one large proposal takes most of the viewport and leaves the edge of its neighbor visible. Each sheet uses aligned content rows to help comparison. Preview images preserve their composition through containment. Scrolling uses proximity snapping and can be driven by dedicated arrows.

Notes and the own-direction field are below the gallery, with direct links to their inputs. A fixed action bar carries the selection summary and decision controls. At short viewport heights, the bar joins the document flow.

## Elevation & Depth

Flat surfaces and hairline borders provide the main separation. The pressed theme control uses a small contact shadow. Selection is marked with an inset indigo outline, and the lightbox darkens the surroundings to give the preview focus.

## Shapes

Cards have 14px corners. Preview frames and buttons have 8px corners, with smaller swatch and selection-control radii. Thin rules separate content groups and border the action bar. Circular step and radio indicators keep control shapes familiar.

## Components

### Proposal sheet

A title and selection control introduce each surface. Preview, palette, thesis, type sample and supporting information align across proposals where present. The full detail disclosure expands the supplied information. A recommended proposal receives a small indicator.

### Selection and actions

Selecting a proposal fills its selection control with the accent, reveals the check icon and outlines the sheet. Confirmation is a separate primary action. The footer carries the selected name and its miniature palette. Secondary actions use outlined or text controls. Disabled and focus-visible states remain legible in both themes.

### Palette

Equal-width, labeled swatches show the supplied color values. Each swatch has a hex code and an optional role beneath it, with readable labels on the card surface.

### Navigation

A range indicator describes the visible proposal positions. Previous and next buttons move the gallery and disable at its limits. The theme selector explicitly identifies the active light or dark appearance and remembers the choice locally.

### Fields and preview

Text fields use the surface color, a fine border and generous padding. Preview zoom opens an accessible dialog with a close control. Empty or failed previews have a neutral or palette-based placeholder. The done state gives a plain, conspicuous confirmation.

## Do's and Don'ts

- Do keep the actual proposals dominant and their content aligned.
- Do give selection, confirmation and keyboard focus the accent.
- Do use the supplied imagery and palettes in either theme.
- Do support native touch and keyboard operation, visible focus and reduced motion.
- Do preserve the standalone local implementation and system font fallbacks.
