# M11 shell and public UI

`@/components/shell` exports:

- `PublicShell({ children })`: public header, fictional-evaluation notice, main,
  footer, privacy/terms links and progressively enhanced install UI.
- `AppShell({ children, links, title?, actions? })`: server-rendered presentation
  shell with desktop sidebar and mobile safe-area bottom navigation. `links` is
  `readonly ShellLink[]` with `href`, `label`, optional `current` and `icon`.
  Supply the appropriate pre-/post-activation links from the consuming module.
  No hardcoded discovery access, auth lookup, or authorization decisions.
- `InstallPrompt()`: only offers an install button when the browser provides a
  real install event; otherwise iOS guidance where applicable. No storage.

`EditorialPage` is an internal public article scaffold. The root layout registers
the service worker independently of either shell. Do not nest a second main inside
these shells. `#main-content` is the skip-link target.

Brand text/colors live in `src/core/brand.ts`; visual tokens in `app/globals.css`.
System Palatino/Iowan/Georgia display and Segoe UI/Helvetica/Arial body stacks
require no font network requests. Existing shadcn HSL token names remain supported.
`.dark` tokens are selected by the existing next-themes provider.

## PWA privacy boundary

`public/sw.js` precaches exactly the neutral offline document and three original
PNG icons. It does not cache HTML, RSC, APIs, answers, photos, signed URLs, messages,
or any runtime response. A failed navigation displays a generic offline document.
Non-navigation private requests are not intercepted. There is no offline queue.
New worker versions clean only obsolete `common-ground-public-*` caches.

Logout integration may post `{ type: "CLEAR_APP_CACHES" }` to the active worker.
Only nonessential public cache entries exist; domain owners must separately clear
their own in-memory state on logout. Root header configuration must serve
`/sw.js` with `Cache-Control: no-store` (primary-owned configuration).

The PNG mark was drawn originally using two overlapping outlined story cards and
a shared clay line on sage. The same design is rendered as inline SVG in the
wordmark. All meaningful icon artwork is inside the central maskable safe area.
No stock images, real faces, testimonials, or traction claims are used.
