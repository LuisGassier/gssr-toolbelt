/**
 * 18 — Shared-element transition: thumbnail morphs into detail hero
 * Stack: React 19.3 <ViewTransition> + Next.js 16.5 App Router (zero config) | Vanilla: @view-transition + view-transition-name
 * CSS: css/view-transitions.css (r18)
 *
 * PURPOSE  Keep identity across a route change: the grid image becomes the detail hero
 *          (position/size morph) while the rest of the page swaps. This is React's
 *          declarative wrapper around the browser View Transitions API; never call
 *          document.startViewTransition yourself on the same page.
 * BEST FOR Photo portfolios, product grids, article cards → detail pages, especially when
 *          the destination is prefetched/cached so both trees commit together.
 * AVOID    When destination data suspends into a fallback first (no pair forms — use a deliberate
 *          fallback/enter animation instead); naming many elements at once (layout cost + GPU
 *          memory); relying on browser Back/Forward to animate (React integration skips those
 *          to preserve scroll/form restoration); React < 19.3 or Next App Router without the
 *          19.3+ ViewTransition export.
 * CHOREO   Named pair: name={`photo-${id}`} + share="morph" + default="none" on BOTH grid
 *          and detail <ViewTransition>. Trigger: Link navigation (a Transition).
 *          Default morph: browser-interpolated position + size, 0.4s via CSS on
 *          ::view-transition-group(.morph); image pair blurs up to 3px at 30% to hide
 *          pixel interpolation artifacts (via-blur keyframe, 400ms).
 *          default="none" disables the browser's crossfade for unrelated transitions so only
 *          the morph runs. Directional route motion: add transitionTypes + enter/exit classes.
 * PERF     View transitions snapshot old and new states (pseudo-element images). Keep named
 *          elements to 1–2 per navigation; avoid blurring huge hero images (the blur on the
 *          image-pair is small: 3px, 400ms). Duration 350–450ms. Images: explicit dimensions,
 *          fetchpriority="high" on detail hero, prefetch Link (Next default for in-view links).
 * REDUCED  CSS @media (prefers-reduced-motion: reduce) sets animation-duration: 0s and
 *          animation-delay: 0s on ::view-transition-old/new/group; page swaps instantly.
 *          (React does NOT auto-disable animations for reduced motion.)
 * A11Y     <Link> stays a real anchor: keyboard, middle-click, cmd-click, open-in-new-tab work.
 *          View transitions are visual only; focus/screen-reader order follow normal route
 *          navigation. Ensure focus after navigation lands on the new page's heading/main
 *          (Next handles scroll; add a skip-link + focusable <main>). Old snapshots are
 *          non-interactive imagery. Don't put essential status text only in the transition.
 * MISTAKES Two mounted elements sharing one view-transition-name at the same time (transition
 *          is skipped or wrong element morphs); using positional keys without stable IDs;
 *          naming an element that is outside the viewport (no pair forms); wrapping a whole
 *          page in a named ViewTransition and expecting children to morph; adding
 *          default="none" without share="morph" (silently disables the morph); forcing
 *          document.startViewTransition alongside React; expecting the morph on router.back().
 */
import { ViewTransition } from "react";
import Link from "next/link";

export type Photo = { id: string; title: string; src: string; width: number; height: number };

/** Server or Client Component — ViewTransition works in both. */
export function PhotoGrid({ photos }: { photos: Photo[] }) {
  return (
    <ul className="r18-grid">
      {photos.map((photo) => (
        <li key={photo.id}>
          <Link href={`/photos/${photo.id}`} className="r18-card" aria-label={`View ${photo.title}`}>
            <ViewTransition name={`photo-${photo.id}`} share="morph" default="none">
              <div className="r18-thumb">
                <img
                  src={photo.src}
                  alt={photo.title}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </ViewTransition>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** app/photos/[id]/page.tsx — the same name is the entire contract. */
export function PhotoDetail({ photo }: { photo: Photo }) {
  return (
    <article className="r18-detail">
      <ViewTransition name={`photo-${photo.id}`} share="morph" default="none">
        <div className="r18-hero">
          <img
            src={photo.src}
            alt={photo.title}
            width={photo.width}
            height={photo.height}
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </ViewTransition>

      <header className="r18-meta">
        <h1>{photo.title}</h1>
        <Link href="/photos" transitionTypes={["nav-back"]} className="r18-back">
          ← All photographs
        </Link>
      </header>
    </article>
  );
}

/* Notes
 * - For Suspense loading states, mount the skeleton ViewTransition only AFTER data resolves so
 *   the destination hero commits in the same navigation transition as the grid unmount
 *   (prefetch the detail route/data). If it suspends, style the fallback with exit/enter
 *   classes instead (see Next.js guide "Designing view transitions").
 * - If both routes are already cached and still don't morph, confirm (a) `share="morph"` is on
 *   both, (b) only one `photo-${id}` exists in the document at a time, (c) target is on-screen.
 * - Motion alternative when you are not using route navigation (same-route overlay/modal):
 *   give both states `layoutId={`photo-${id}`}` inside <AnimatePresence>, with the detail
 *   rendered in a portal; layout animations handle scale correction automatically.
 * - Pure MPA alternative: `@view-transition { navigation: auto; }` in both documents and the
 *   same `view-transition-name` in CSS; Chrome/Edge 126+, Safari 18.2+, Firefox 162+.
 */
