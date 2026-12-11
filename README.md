# Top Star CRM — HTML + Tailwind screens

Static, responsive HTML for every approved screen of the Top Star Driving School CRM: the instructor app, the sign-in screens and the student payment pages. Built from the Figma designs with Tailwind CSS v4 and the Top Star design tokens, as a hand-off for the React build.

- **45 pages**: 18 screens plus their states (errors, messages, sheets).
- **Responsive**: every page follows the four designed sizes: Mobile 390, Tablet 768, Laptop 1280, Desktop 1440.
- **Linked like the prototype**: buttons and links go to the next screen. Forms do not validate or save anything.
- **A little JavaScript, kept separate** in `src/scripts/main.js`: switches and skill chips toggle, the branch menu opens, Log Lesson works out the duration from Start and End time, and the payment amount choice switches page. Pages only carry `data-*` and ARIA hooks. Other states (errors, sheets, dialogs) are separate pages.

## Run it

Needs Node.js 20 or newer.

```bash
npm install
npm run dev       # http://localhost:5173 — start at index.html
npm run build     # static site in dist/
npm run preview   # serve dist/ locally
```

`dist/` is a plain static site: deploy it to any host (Vercel, Netlify, S3…). It also works opened straight from disk: double-click `dist/index.html`. The build loads the script as a classic deferred script, without `crossorigin`, because browsers block module scripts on `file://` pages (see `worksFromDisk` in vite.config.js).

## What's where

```
index.html                 List of every screen and state
components.html            Every shared component and its states
pages/                     One HTML file per screen or state (a1-…, n1-…, p1-…)
src/styles/tokens.css      Design tokens (Figma variables) as CSS variables, light + dark
src/styles/main.css        Tailwind theme built from the tokens
src/styles/components.css  Shared components: one ts-* class family per Figma component
src/styles/areas/*.css     Components used only in one part of the app (signin-payment.css, instructor.css)
src/scripts/main.js        Demo interactions (no markup inside)
src/partials/*.html        Shared layout parts (sidebar, app bar, bottom nav, auth and payment layouts)
images/                    Logo files
docs/CONVENTIONS.md        The rules every page follows
vite.config.js             Vite multi-page setup + the small include step for partials and icons
```

## Design tokens

All colours, type, spacing, radius, shadows and breakpoints come from the Figma file's variables and styles. Never hard-code a value; use the token.

| Token type | CSS variable | Tailwind utility |
|---|---|---|
| Colour | `--brand-red`, `--surface-raised`, `--ink-muted`, `--border` … | `bg-brand-red`, `bg-surface-raised`, `text-ink-muted`, `border-border` |
| Type | — | `text-display`, `text-title-1/2/3`, `text-body`, `text-small`, `text-label`, `text-stat`, `text-button`, `text-nav` |
| Spacing | `--space-1` … `--space-16` | Tailwind steps match: `p-4` = 16px, `gap-6` = 24px |
| Radius | `--radius-sm/md/lg/xl/full` | `rounded-sm/md/lg/xl/full` |
| Shadow | `--shadow-sm/md/lg` | `shadow-sm/md/lg` |
| Breakpoints | — | `tablet:` ≥768, `laptop:` ≥1024, `desktop:` ≥1440 |

Colour rules from the design system:
- **Brand red** is only for the single primary action on a view, the active nav item and the current-time line. Errors use `danger`, not brand red.
- Status colours (`success`, `warning`, `danger`, `info`) always come with a word or an icon.

Dark-mode values are defined in `tokens.css` (`data-theme="dark"`). The screens were designed and approved in the light theme only.

## Components → React

Each `ts-*` class family in `components.css` (and the area files) matches one Figma component, for example `ts-btn` = Button, `ts-input` = TextField, `ts-lesson` = LessonCard, `ts-nav` = BottomNav, `ts-side` = Sidebar. In React, make one component per family and keep the class names, or move the CSS into the component.

- Variants are modifier classes: `ts-btn-primary`, `ts-btn-ghost`, `ts-btn-sm`, `ts-badge-success` …
- State uses ARIA attributes, so it stays accessible: `aria-current="page"` (active nav), `aria-pressed` (segments, chips), `aria-checked` (switches), `aria-invalid` (field errors).
- Partials in `src/partials/` are layout components: `app-shell-*` (instructor frame: sidebar, app bar, bottom nav), `auth-*` (sign-in layout), `pay-*` (payment layout).
- Icons are [Lucide](https://lucide.dev), the same set as in Figma. In React, use `lucide-react` with the same names.
- Font: [Figtree](https://fonts.google.com/specimen/Figtree), 400/500/600/700.

## Includes (build step)

To avoid repeating markup, pages use two comments that Vite expands at build time:

```html
<!-- @include sidebar active="today" -->   inserts src/partials/sidebar.html
<!-- @icon calendar-days class="size-5" --> inserts the Lucide icon as inline SVG
```

The built files in `dist/` contain the full HTML.

## Notes

- Sample data (Mike Thompson, Jordan Patel, amounts and dates) is the same as in the approved designs.
- Message and error states were designed at mobile size. Each state page uses the screen's normal responsive layout at larger sizes.
- On laptop and desktop, My Tickets is a column on the Raise Ticket page. `n7-my-tickets.html` therefore shows the Raise Ticket layout at those sizes, as designed.
- The card payment page itself is hosted by Converge (Elavon) and is not part of this project. P3 links straight to P4 (success) and P5 (not completed).
- Bottom sheets and dialogs (Mark Complete, Add Time Off, Change Password on laptop) are shown open on their own state page, over a non-interactive (`inert`) copy of the screen behind.
- A few icons are not named in Figma and were chosen from Lucide to match the drawing: the Declined badge (circle-alert), branch badges (map-pin), licence badge (clock) and Add Time Off (plus).
- Text can wrap a word earlier than in Figma in a few places, because browsers render Figtree slightly wider than Figma does.
