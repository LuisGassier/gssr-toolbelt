# 04 · Navigation & Discovery

## Contents

- 4.1 Search, command palette, filters & faceted navigation
- 4.2 Navigation (desktop, mobile, sidebar) & footer
- 4.3 Product discovery: catalog, cards, grid/list/map/spatial, galleries, before/after

Field guide for finding things: search, command palettes, filters and facets; desktop/mobile
navigation, sidebars and footers; catalog browsing, cards, maps, spatial canvases, galleries and
before/after. Companion to `00-reinvention-framework.md` and `07-accessibility-contracts.md`.

**How to read the tables**
- **Level:** L1 restyle · L2 interaction-model change · L3 new metaphor/ritual.
- **Complexity:** S = hours–1 day · M = 1–3 days · L = 3–7 days · XL = 1–3+ weeks incl. assets/perf.
- **Budget:** discovery and filtering can carry an L2 moment; **navigation stays predictable** — one
  signature menu treatment at most, and never at the cost of finding things in under a second. Two
  ways back (visible text list + search) is the rule for every spatial or visual model.

---

## 4.1 Search, command palette, filters & faceted navigation

**Jobs.** Find a known item fast · narrow a large set by attributes · express an intent in words ·
recover from zero results · jump to pages/actions on repeat visits. **What must survive:** visible
result counts, removable active filters, a text/search fallback, keyboard operation, and a real
exit from zero results.

**Default — top search box + left checkbox sidebar + sort select + result grid + pagination.** Faceted
search is powerful and expected; the default fails when filters cover results on mobile, counts are
missing, impossible combinations dead-end, sliders demand precision, and "search" is really an action
command in a text box.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Command palette (L2 · M) | Exchange the container | ⌘K/Ctrl+K overlay with grouped results (Pages · Items · Actions), recents on empty, scopes via prefixes or Tab, key hints in the footer, Esc closes. | Pro tools, dashboards, docs, project tools with many actions. | Content-only marketing sites; mobile-first audiences; visitors who never use shortcuts. | Combobox + listbox with `aria-activedescendant`; focus moved into input and restored; visible trigger + shortcut also in menus; visible search field fallback. |
| Grouped suggestions with sparing previews (L1 · M) | Compress & anticipate | Dropdown groups Suggestions, up to two direct hits with thumbnail + price, and Categories; matched text highlighted; "Search for X" always last. | Ecommerce, multi-type docs, media libraries. | Tiny catalogs with no suggestion data; slow image loads. | Combobox/listbox roles; `aria-activedescendant`; highlight doesn't hide accessible name; Esc restores input; native search form fallback. |
| Scoped search with tabs/prefixes (L1 · M) | Exchange the control | Segmented scopes (All · Products · Guides · Help) above the field; Tab cycles scope; prefixes like `help:` for power users; scope named in the placeholder. | Sites mixing docs, blog, shop and community. | Single-content sites where scopes add noise. | Scope change announces new result type; suggestions stay in scope; default "All" remains; separate per-section search fallback. |
| Intent bar with editable structured chips (L2 · L) | Compress & anticipate | One sentence query becomes visible editable chips ("Red ×", "Under $200 ×") plus results; chips can be removed/edited; "Browse all filters" tray stays. | Complex catalogs, travel, real estate, B2B parts, marketplaces. | 10-item catalogs; unverifiable AI parsing; users who want plain checkboxes. | Announce parsed chips + count; chips are buttons with descriptive names; typing works as plain keyword search; keyword + facet tray fallback. |
| Query-as-sentence filter builder (L2 · M) | Exchange the container | Active filters read as a sentence above results ("In stock · Under $200 · For small spaces"); each token opens its options; "+ Add filter" appends; clear all. | Multi-attribute shopping, jobs, travel, real estate. | Single-facet filters; filters that rarely combine. | Chips are buttons with `aria-expanded`/`aria-pressed`; updates announced; keyboard removal; checkbox sidebar fallback. |
| Filter tray over live results (mobile) (L2 · M) | Exchange the choreography | A bottom sheet covers 60–75% of the screen while results visibly update behind; sticky result count + Apply; active chips remain on the results page. | Mobile ecommerce, marketplaces, real estate, travel. | Slow queries where the preview lags; tiny catalogs. | `role="dialog"`; focus enters tray and returns to trigger; Apply button; group counts in text; swipe-close also has a button; full-page filter screen fallback. |
| Facet histograms + live range sliders (L1 · M) | Exchange the control | Price/year/size histogram above a dual-handle range; counts update as handles move; typed min/max inputs stay synced; clear-range button; counts on every facet value. | Real estate, travel, used cars, electronics, B2B parts. | Non-numeric or tiny-range attributes; slow backends. | Dual range is not drag-only: typed min/max + arrow keys; labels above track; debounce count updates; two number inputs + Apply fallback. |
| Visual filter swatches / mood tiles (L1 · M) | Exchange the control | Visual attributes (colour, style, room, pattern) are chosen by clicking large swatches/tiles with names; selected chips appear above results. | Fashion, interiors, art, wallpaper, furniture, beauty. | Non-visual attributes; colour-blind-critical distinctions without labels. | Each swatch is a checkbox/radio with accessible name; pattern/check for selected; text-list toggle beside it; named checkbox fallback. |
| Sort lenses with plain-language outcomes (L1 · S) | Exchange the control | Segmented "lenses" (Best overall · Cheapest · Fastest · Smallest footprint) each explain their rule; "More sorting" select keeps standard keys. | Curated catalogs, furniture, electronics, gifts. | Users who expect exact price/date sort first; huge result sets needing many keys. | Radio/button group with `aria-pressed`; helper text explains ranking; sort change announced; standard `<select>` fallback. |
| Zero-results rescue module (L2 · S) | Exchange the choreography | "No exact matches for X" + corrected term, 3–5 near matches with preview, broader categories, popular items and a human contact link; query stays editable. | Ecommerce search, docs, support, job boards. | Compliance search where unrelated results mislead. | Status announced; heading focused/linked; suggestions are real links/buttons; no sarcastic copy; static no-results text fallback. |
| Saved search / follow (L2 · M) | Exchange the choreography | Save a filter combination with a name, alert channel and frequency; one-tap re-run from account; new-match count in nav. | Marketplaces, real estate, job boards, drops. | Low-volume catalogs; no-account audiences (offer shareable URL). | Save is a normal dialog/form; frequency explicit; unsubscribe in every alert; no pre-ticked marketing; copy-URL fallback. |
| Keyboard shortcuts legend in place (L1 · S) | Add character | Empty palette/search shows 4–6 operator hints (`@` people, `#` orders, `>` commands) and a link; mobile shows type chips instead. | Power tools, support consoles, developer docs. | Consumer sites; shortcuts without visible equivalents. | Single-character shortcuts only on focus (WCAG 2.1.4) or remappable; hints are readable text; every action has a button; static help text fallback. |
| Visual / camera search (L2 · L) | Exchange the medium | Snap or upload a photo, crop a region, see exact and visually similar results; parsed attributes become editable chips; "search by text" always available. | Fashion, furniture, decor, auto parts, plants, art. | No image metadata; text-only services; low bandwidth. | Labelled, keyboard-accessible upload; alt text; results as list; say why items match; plain text search fallback. |

**Top picks for award-level sites**
- **Filter-led catalog (desktop + mobile):** filter tray over live results on mobile + query-as-sentence
  chips + counts on every facet value. Cheap, legible, memorable.
- **Expressive/visual catalog:** intent bar → editable chips → visual swatch filters; keep a "Browse all
  filters" tray for people who prefer checkboxes.
- **Pro/dashboard contexts:** command palette as the L2 signature, with visible search and menus intact.
- **Always:** zero-results rescue and sort lenses. They cost almost nothing and make the whole search
  feel authored.

**Decision guide**

| Catalog size / user | Filter model | Search model |
| --- | --- | --- |
| < 20 items | Visible swatch/tag filters or none | Simple search, grouped suggestions. |
| 20–500, mostly visual | Visual swatches + sentence chips | Autocomplete with 1–2 previews. |
| 100s–1000s, multi-attribute | Facet tray + histograms/ranges + saved search | Intent bar + scopes. |
| Power users, repeat actions | Saved views, filter sentence | Command palette + recents. |
| Mobile-heavy | Bottom-sheet filter tray with live count | Scoped suggestions + type chips. |

**Concept sketch — "Say it, see the chips, tune the tray"**
- **Mechanic:** the search field accepts a phrase ("red dresses under 200 in stock"). On submit (or
  pause), parsed filters appear as a readable chip row directly under the field: "Dresses × · Red × ·
  Under $200 × · In stock ×" followed by "Clear all". Below, results update with a count ("38 results").
  "All filters (4)" opens the full tray (side panel on desktop, bottom sheet on mobile) with counts and
  histograms for anything not yet chosen.
- **Affordance:** each chip is a button with a clear ✕ and a descriptive accessible name ("Remove filter:
  Red"); pressing one opens a small popover to change the value instead of only deleting it. The
  keyword text stays editable in the field at all times; no hidden state.
- **Keyboard & semantics:** the field is a native search input in a `<form role="search">`; result
  count is a polite live region debounced ~400 ms; chips are in a labelled list; the mobile tray is a
  `role="dialog"` with Apply, Close button, focus trap and return; filters also live in a normal
  `<details>` checkbox form for no-JS.
- **States:** empty (suggested categories + popular) · parsing (skeleton chips) · zero results (rescue
  module inside the same region, with "Remove 'In stock'" style shortcuts) · error (keep previous
  results, show "Couldn't refresh — retry") · no-JS (GET form with named params renders the same
  results server-side).
- **Motion:** chips stagger in 40 ms (max 200 ms), results FLIP 180 ms; reduced motion = instant.

**Pitfalls & microcopy**
- Filters must never hide results while you're still choosing on mobile unless the live count is
  visible; always offer Apply.
- Every facet value shows a count; impossible combinations are disabled with a reason and a one-tap
  remove of the conflicting filter.
- A palette with no visible trigger or without a keyboard equivalent for every command is a trap.
  All shortcuts also live in visible menus.
- **Strings:** `Search or jump to… Try "new project" or type > for commands` · `38 results for Dresses ·
  Red · Under $200 · In stock` · `No exact matches for "linen blazer size 8". Close matches: 5 linen
  blazers in other sizes · remove "Size 8" to see all linen blazers.` · `Nothing else matched all 4
  filters. Remove "Under $200"?` · `Filters (4) · 38 results · Apply`

---

## 4.2 Navigation (desktop, mobile, sidebar) & footer

**Jobs.** Know where you are and what the site offers; get to any major section in one step; reach the
primary action; find contact/legal help; orient on mobile. **What must survive:** visible links in
semantic order, current-page indication, a close button near the trigger, skip-link, Esc behavior, and
all primary actions reachable without opening a menu on desktop.

**Default — sticky top bar + links + hamburger; footer link columns.** Conventional and learnable, so
keep its bones. It becomes wallpaper when every site uses it, disappears inside immersive canvases, and
on mobile the hamburger hides the site's scope; the footer degenerates into a link dump with no ending.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Full-screen editorial menu (L1 · M) | Exchange the container | Menu is a designed table of contents: oversized numbered items, short descriptors, one preview image, contact + socials; trigger morphs into Close in the same corner; Esc + scroll lock. | Agencies, portfolios, fashion, hospitality, launch sites with few sections. | 30+ destinations; task-mode repeat users; high-frequency commerce. | `role="dialog"`, focus to first item, trap, Esc, trigger label toggles, real anchors; reduced motion skips overlay animation; static bar + dropdowns fallback. |
| Expanding bar menu (L2 · M) | Exchange the container | Horizontal/vertical bars expand in place to reveal preview links while the index of all sections stays visible as slim bars; close button sits next to the trigger, not across the screen. | Portfolios with 4–6 sections, product suites, editorial microsites. | 7+ sections; cramped mobile widths; arbitrary deep-page hopping. | Bar trigger is a `<button aria-expanded aria-controls>`; panel labelled; close adjacent; keyboard sequential; standard accordion fallback. |
| Filmstrip preview nav (L2 · M) | Exchange the container | Section names in a column; focusing or hovering one slides a strip of preview imagery beside it; on touch, first tap previews, second tap navigates (disclosed). | Photography, film, architecture, fashion, art portfolios. | Text-heavy services; fast repeat tasks; low bandwidth. | Focus triggers the same preview as hover; previews have alt text; two-step touch is labelled ("Tap again to open"); plain link list with thumbnails fallback. |
| Adaptive chameleon header (L2 · M) | Exchange the choreography | Header density/actions follow context: transparent over hero → compact solid bar with CTA/cart on scroll → task-aware on product/checkout (no nav, secure header). | Brand-led ecommerce, long editorial pages, immersive sites with a task layer. | Apps needing a stable global nav at all times. | Never hide all nav on desktop; skip link stays; sticky header must not obscure focused elements (2.4.11); solid contrast; static header fallback. |
| Floating pill dock with mode switch (L2 · M) | Exchange the container | A bottom/top-centre pill holds the primary CTA ("Reserve") + menu toggle; expands into full nav; hides/reveals on scroll direction; respects safe area. | Immersive booking/product/WebGL single-scene sites. | Long documents; dense dashboards; many destinations. | Avoid bottom browser-UI zone; 44 px targets; never covers focused content; menu is a focus-trapped dialog; fixed top bar fallback. |
| Spatial map / floor-plan nav (L2 · L) | Exchange the metaphor | Stylised venue/campus map with labelled zones; focus/hover highlights and shows sub-links; clicking filters content; breadcrumb says where you are; list toggle beside it. | Museums, galleries, resorts, campuses, festivals, multi-building venues. | Abstract services; small sites; audiences with no location context. | Map never the sole nav: same zones as a text list; regions are buttons with names; zoom buttons; list fallback. |
| "Everything" index page (L1 · S) | Exchange the container | One typographic A–Z / chapter index of every page, post or project with counts, filters and a search field; current items highlighted; linked from the footer. | Content-rich editorial sites, large blogs, docs, many case studies. | 5-page marketing sites; urgent task flows. | Semantic headings/lists; labelled filter; skip links; counts as text; generated sitemap fallback. |
| Interactive footer colophon (L2 · M) | Exchange the container | Footer is a designed ending: oversized "Start a project" CTA + email, local time and availability, minimal sitemap, socials as text, inline newsletter, tiny credits, labelled back-to-top. | Agencies, portfolios, studios, restaurants with a distinct voice. | Deep-link-heavy ecommerce; legal-heavy sites. | Real heading structure; local time uses `<time>` and doesn't chatter; status not colour-only; labelled newsletter; standard footer fallback. |
| Bottom tab bar for app-like mobile (L1 · S) | Exchange the container | Fixed 3–5 destination bar with icon + text labels, active indicator, optional centre action; hidden on checkout/forms; safe-area padding; badges for cart/inbox. | Repeat-use commerce, booking, communities, member portals, PWAs. | Content/marketing sites; deep hierarchies. | Visible labels; `aria-current="page"`; 44 px targets; never covers focused inputs or consent banners; hamburger drawer fallback. |
| Breadcrumb story trail (L2 · S) | Exchange the container | Readable trail ("Work / Film / Title / Chapter 3") with chapter dropdown that also serves as story progress and back navigation; collapses to "Back to Film" on mobile. | Case studies, editorial series, multi-chapter stories, docs. | Flat sites; filter-driven result pages. | `<nav aria-label="Breadcrumb">` with ordered list; `aria-current="page"` on last; back link is a real href; standard breadcrumb fallback. |
| Sitemap drawer / plain-text command index (L1 · S) | Exchange the container | Searchable multi-column sitemap grouped by audience, with recent visits and top tasks; "/" focuses the filter; mobile accordion groups; contact/help at the bottom. | Large enterprises, universities, government, big commerce departments. | Small brand sites. | `role="dialog"` with labelled heading; filter has live result count; focus trap/restore; logical DOM column order; mega menu fallback. |
| Contextual "continue" rail / recents (L2 · M) | Exchange the choreography | A dismissible secondary rail shows recently viewed items, compare tray and logical next step; hidden on first visit; stored locally with a privacy note and clear-history. | Considered purchases, multi-step research, B2B evaluation, learning platforms. | Cold first-time traffic; privacy-sensitive contexts. | Heading structure; dismiss control; never reorders global nav; clear-history link; standard related-links section fallback. |
| Menu as typographic experience (L3 · L) | Exchange the metaphor | Navigation becomes a brand artifact — a kinetic poster or mini-scene where every label is still a real link with a description, close stays fixed, CTA always visible. | Launch campaigns, events, concept brands, studio homepages. | Anything needing fast lookup; accessibility-critical services; large IA. | Every label is real text in logical DOM order; focus visible; reduced motion instant; test at 200% zoom; static sitemap overlay fallback. |

**Top picks for award-level sites**
- **Brand/studio site:** full-screen editorial menu (L1) or expanding bar menu (L2), plus an
  interactive footer colophon as the designed ending. Highest perceived craft per hour.
- **Immersive/canvas site:** floating pill dock with mode switch + adaptive header. Keep a visible
  desktop nav path and skip link.
- **Content/commerce:** predictable top bar, "Everything" index for large archives, breadcrumb story
  trail on long-form; bottom tab bar only for genuinely app-like repeat use.
- **Reserve L3** for campaign/launch microsites where the menu itself is the announcement; never on a
  site where people arrive to find a price or a phone number.

**Concept sketch — "A table of contents that still behaves like a door"**
- **Mechanic:** the header stays a slim bar (logo · 4 section links · primary CTA on desktop). On
  mobile and on click of "Menu", a full-screen editorial sheet opens: oversized numbered section names
  with one-line descriptors, a single large preview image that changes with focus, and a bottom strip
  with contact email, local time and the CTA. The Menu button stays in the same spot and becomes
  "Close".
- **Discoverability:** the trigger reads "Menu — 4 chapters, one project, and a way to reach us"; the
  sheet shows every top-level destination without hovering; hover/focus only adds a preview.
- **Keyboard & SR contract:** the sheet is a `role="dialog" aria-modal="true"` labelled by its heading;
  focus moves to the first link on open, Tab is trapped, Esc closes and returns focus to the trigger;
  background gets `inert`; the trigger has `aria-expanded` and its accessible name changes to "Close
  menu". Items are real `<a>` elements in DOM order; preview imagery is `alt=""`. Current page link has
  `aria-current="page"`.
- **Mobile:** items are 56 px tall, the preview image sits as a low-opacity backdrop (no hover
  dependency), and the contact strip sticks to the bottom above the safe area. Scroll inside the sheet
  is allowed; background scroll is locked.
- **Motion & fallback:** sheet clip/fade 260 ms, item stagger 30–40 ms, reduced motion = instant; close
  in under 300 ms. Without JS the menu is a normal link list in the footer / `<noscript>` block; the
  desktop nav is never hidden behind the trigger.

**Pitfalls & microcopy**
- Close button must sit near the trigger (same corner), be visible, and Esc must work — pointer travel
  across a full-screen overlay is a known complaint even on award-winning menus.
- Hover-only submenu access is broken on touch and keyboard; focus must reveal the same content.
- Sticky headers and bottom docks must not cover focused fields or anchor targets (`scroll-padding-top`).
- **Strings:** "Menu — 4 chapters, one project, and a way to reach us" · "Close" · "Work / Film / Moon
  in the 12th House / Chapter 3" · "Start a project → hello@studio.com · Local time 14:32 · Booking
  from February" · "Tap again to open" (touch previews) · "Everything we've made, A–Z".

---

## 4.3 Product discovery: catalog, cards, grid/list/map/spatial, galleries, before/after

**Jobs.** Browse a collection with a sense of scale, taste and context; compare candidates; stumble on
something relevant; understand transformation or provenance. **What must survive:** a text/list
equivalent, saved or compared items, position in the set, and no spatial or drag-only interaction.

**Default — equal product grid + sidebar filters + pagination.** Scannable and scalable, which is why
every store uses it. It flattens hero and long-tail items into identical boxes, hides variation depth
and scale, and gives no context; visually driven categories suffer most.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Centered filmstrip catalog (L2 · M) | Exchange the container | Horizontal strip with the active item centred and neighbours peeking; scroll-snap + arrow buttons; filters above; active item's details below; position "4 of 18". | Film/portfolio archives, fashion drops, furniture collections, art editions. | Hundreds of SKUs; side-by-side comparison; task-driven search. | Visible Prev/Next + list toggle; cards are links/buttons; no vertical-wheel hijack; announce active index; responsive grid fallback. |
| Shoppable lookbook with hotspots (L2 · M) | Exchange the container | Styled scene with numbered hotspot buttons opening a side panel of products (image, name, price, swatches, add); a complete list of scene products sits below. | Fashion, interiors, beauty routines, travel gear, food styling. | Styling assets misrepresent what's for sale; no styling budget. | Hotspots are buttons with names/numbers; the list below is the equivalent access; scene has alt text; grid fallback. |
| Before/after / inside-out reveal (L2 · M) | Exchange the medium | Draggable divider or slider compares two states (raw→finished, waste→material, before→after); labelled sides; keyboard arrows; multiple comparisons in a gallery. | Furniture, beauty, sustainability, renovations, retouching, food sourcing. | No real visual transformation; accuracy-critical contexts without authentic assets. | Never drag-only: native range or Show before / Show after buttons; both images have alt; reduced motion = stacked pair; side-by-side fallback. |
| Build-a-set bundle shelf (L2 · L) | Exchange the container | Starter slots (chair, lamp, table) fill as items are added; completeness ring, bundle total and savings update; suggestions fill gaps; one-tap add set to cart. | Furniture, outfits, gift sets, hobby kits, kitchen systems. | Single-item purchases; incompatible parts. | Slots are labelled regions with headings; "Add to set" button names; totals live region; remove per slot; move buttons not drag; bundle page fallback. |
| Color/material-first catalog (L2 · M) | Exchange the container | Browse by a colour/material spectrum rail; choosing a family shows items across categories; each card lists all its named swatches. | Furniture, paint, fashion, textiles, ceramics, cars. | Function-first B2B components; huge near-identical colour sets. | Rail is a radio/checkbox group with names; pattern/check for selected; product swatches named; category grid + colour filter fallback. |
| Map-first local discovery (L2 · L) | Exchange the container | Clustered map + filter chips; clicking a pin/cluster opens a place card; synced sidebar list; "search this area"; list/map toggle on mobile. | Restaurants, hotels, real estate, local makers, events, stores. | Digital-only products; nationwide shipping catalogs. | List first-class; zoom buttons; no drag-only pan; geolocation on request; list + neighbourhood filter fallback. |
| Spatial canvas / infinite board (L2 · XL) | Exchange the container | Pan-and-zoom board with items clustered by room/style/drop; zoom controls + minimap; click opens a peek panel; "list view" shows the same order. | Moodboards, large collections, inspiration discovery, marketplaces. | Specific-item search; low-power mobile; screen-reader-first tasks. | Full list/grid equivalent; pan/zoom via buttons and keys; DOM focus order not coordinates; virtualise tiles, pause offscreen; filtered grid fallback. |
| 3D lineup / AR preview shelf (L2 · XL) | Exchange the medium | Hero products as orbitable 3D objects on a stage; lineup switcher; feature hotspots; colour switch; optional AR "view in your space"; static gallery default. | Hardware, furniture, footwear, watches, packaging. | No 3D assets/budget; low-power mobile; commodity items. | Static gallery is the accessible default; DOM buttons control orbit; no auto-spin > 5 s and pause control; 360/static angles fallback. |
| Drop calendar / archival timeline (L2 · M) | Exchange the metaphor | Limited releases shown as a season/year timeline: upcoming drops with date + remind-me form, past drops as archive cards, current drop pinned. | Streetwear, wine clubs, specialty coffee, art editions, game seasons. | Evergreen catalogs with continuous stock. | Real `<time>` elements; reminder is a labelled form; sold-out in text; timeline is a list; newest-first collection page fallback. |
| "Shop the room" by dimensions (L2 · L) | Exchange the control | Enter room width/depth or pick a use-case chip ("small balcony"); results show scaled room overlay or cards with dimension badges and fit warnings. | Furniture, appliances, bikes, plants, storage, cars. | Small accessories; digital goods; buyers without dimensions. | Native inputs/sliders with typed fallback; diagram has text list; units per locale; size filter + dimension text fallback. |
| Compare board (up to 4) (L2 · M) | Exchange the container | A compare checkbox on cards fills a persistent tray; the compare view is a table with sticky attributes and a "differences" highlight; shareable link; mobile wipes two at a time. | Appliances, electronics, bikes, sofas, B2B equipment. | Impulse buys; fewer than 3 comparable items; few shared attributes. | Native `<table>`; checkboxes named "Compare [product]"; differences also marked "differs" in text; horizontal scroll buttons; static compare page fallback. |
| Infinite scroll + persistent saved tray (L1 · M) | Exchange the choreography | Endless feed with a Load more button; items sweep into a persistent Saved tray; "back to position" after viewing a detail; tray supports compare/ask. | Marketplaces, fashion, inspiration feeds, real estate ideas. | Deep-link-required catalogs; low bandwidth. | Load more button (not pure infinite); appended items don't steal focus; tray is a separate list; pagination + wishlist fallback. |
| Concierge curation board (L3 · XL) | Exchange the metaphor | One to three prompts produce a 3–6 item board with "why it fits", trade-offs, total and refine chips; constraints editable; "browse full catalog" always present. | Furniture, gifts, luxury, trips, overwhelming B2B catalogs. | Buyers who know the SKU; high-volume commodity; unverifiable data. | Board is a real list with headings; reasons cite attributes; refine chips are buttons; filters fallback. |

**Top picks for award-level sites**
- **Portfolio/film/art archive:** centered filmstrip catalog with a list toggle — signature-level
  presentation, M effort, no new data model.
- **Fashion/interiors:** shoppable lookbook with numbered hotspots + full product list below; add
  before/after reveals for materials or craft.
- **Considered purchases:** compare board + "shop the room" dimensions; both reduce returns and feel
  bespoke.
- **Local/venue businesses:** map-first discovery *with* a first-class list.
- **Reserve L3** (spatial canvas, concierge board) for one flagship collection where the brand can
  afford the assets and fallback maintenance.

**Concept sketch — "Lookbook scene, then the list"**
- **Mechanic:** a full-bleed styled scene carries numbered hotspot buttons (1–6) anchored to products.
  Selecting one slides in a side panel (bottom sheet on mobile) with the product mini-card — image,
  name, price, available sizes/swatches, "Add to bag" and "View details". Directly beneath the scene, a
  semantic list titled "Everything in this scene" repeats the same products as a grid/list with
  prices, so the image is never the only way in.
- **Affordance:** hotspots are visible numbered circles with a text label on focus/hover; a caption
  reads "6 pieces in this scene · tap a number". No autoplay carousel; the scene is one strong image
  with lazy-loaded alternates.
- **Keyboard & semantics:** hotspots are `<button>`s with accessible names ("View: Ash lounge chair,
  €1,240"); the panel is a non-modal complementary region on desktop and a focus-managed dialog on
  mobile; Esc closes and returns focus to the hotspot; product minis are real links and form controls
  (variant wall rules from 02).
- **States:** loading (image `srcset` + skeleton minis) · product unavailable (price and size buttons
  disabled with reason) · added to bag (button "Added ✓" + polite status + mini-basket link) · image
  fails (scene hides; product list remains).
- **Fallback & mobile:** without JS the list renders as a responsive product grid with styled context
  photos; hotspots are absent, not the source of truth. Reduced motion removes the panel slide (instant)
  and any hotspot pulse. Hotspot targets are 44 px on touch even when the visual dot is smaller.

**Pitfalls & microcopy**
- Filmstrip/spatial models must never hijack vertical wheel scrolling; horizontal scroll-snap + buttons
  is the native-first pattern.
- "Saved tray" and compare state must survive navigation and be announced ("Saved 3 items — compare").
- Before/after sliders need both images preloaded and both labels visible; for reduced motion show them
  stacked side by side.
- Hotspots over a styled scene must match what is actually for sale.
- **Strings:** "Swipe or use arrows — 4 of 18. Neighbours stay in view so you never lose context." ·
  "Everything in this scene (6)" · "Before: raw walnut · After: oiled finish" · "Saved 3 items ·
  Compare" · "Choose your room: 2.4 m × 3.1 m — 18 pieces fit, 4 are tight" · "This drop opens 12 Jan,
  10:00 CET. Remind me by email."
