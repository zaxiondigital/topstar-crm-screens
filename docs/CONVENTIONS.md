# Code conventions

How every page in this project is written, so all pages read as one codebase. Keep to these when you change or add a page.

## Source of truth

- The Top Star CRM Figma designs. Frames are named `<Screen> / <Size> / <State>`, with sizes `Mobile 390`, `Tablet 768`, `Laptop 1280` and `Desktop 1440`.
- Each page starts with a comment naming the Figma frames it implements.
- States (errors, messages, sheets) were mostly designed at Mobile 390. Each state page uses the screen's normal responsive layout with the state applied.

## Stack

- Vite multi-page build, Tailwind CSS v4, no JavaScript framework. Pages live in `pages/*.html`.
- `npm run dev` for a local server, `npm run build` for the static site in `dist/`.

## Styles

- `src/styles/tokens.css`: the Figma variables as CSS variables. Never hard-code a colour, radius or shadow.
- `src/styles/main.css`: the Tailwind theme, built from the tokens. Useful utilities:
  - Colours: `bg-surface`, `bg-surface-raised`, `bg-surface-sunken`, `bg-surface-inverse`, `bg-brand-ink`, `text-ink`, `text-ink-muted`, `text-ink-subtle`, `border-border`, `border-border-strong`, `text-success`, `bg-success-soft`, `warning`, `danger`, `info` (+ `-soft`), `brand-red`, `brand-red-soft`, `brand-red-text`.
  - Type: `text-display`, `text-title-1`, `text-title-2`, `text-title-3`, `text-body`, `text-input`, `text-small`, `text-label` (add `uppercase`), `text-stat`, `text-button`, `text-nav`. Body strong = `text-body font-semibold`.
  - Spacing: Tailwind steps equal the design's space tokens (`gap-2` = 8, `p-4` = 16, `p-5` = 20, `p-6` = 24, `p-8` = 32, `p-10` = 40, `p-12` = 48).
  - Radius: `rounded-sm` 6, `rounded-md` 10, `rounded-lg` 14, `rounded-xl` 20, `rounded-full`.
  - Shadows: `shadow-sm`, `shadow-md`, `shadow-lg`.
  - Breakpoints (mobile first): `tablet:` ≥768, `laptop:` ≥1024 (the sidebar replaces the bottom nav), `desktop:` ≥1440.
- `src/styles/components.css`: one `ts-*` class family per Figma component (ts-btn, ts-input, ts-card, ts-badge, ts-notice, ts-lesson, ts-seg, ts-chip, ts-select, ts-textarea, ts-switch, ts-pagebar, ts-actionbar, ts-item, ts-code, ts-rules, ts-steps, ts-msg, ts-payline, ts-paystep, ts-payhead, ts-amount, ts-avatar, ts-nav, ts-side, ts-appbar, ts-branch …). Use them for components and Tailwind utilities for layout.
- `src/styles/areas/*.css`: components used in only one part of the app (`signin-payment.css`, `instructor.css`), inside `@layer components { … }`.
- Show state with ARIA, not colour alone: `aria-current="page"`, `aria-pressed`, `aria-checked`, `aria-selected`, `aria-invalid`, plus `is-*` classes where a component uses them.

## Includes and icons (vite.config.js)

- `<!-- @include name key="value" -->` inserts `src/partials/name.html`. `{{key}}` is replaced by the value; `{{current:x}}` becomes `aria-current="page"` when `active="x"`.
- `<!-- @icon lucide-name class="size-5" -->` inserts a [Lucide](https://lucide.dev) icon as inline SVG. The default class is `ts-icon` (20px), which component rules such as `.ts-badge svg` can resize; pass `class="…"` to set a size yourself. Icons use `currentColor`.
- A comment at the very top of a partial is its usage notes and is left out of the pages.
- Partials:
  - `head` (title="…") inside `<head>`.
  - `auth-start` / `auth-end` (A1) and `auth-flow-start` / `auth-flow-end` (A2–A4, P1–P2): sign-in layouts.
  - `app-shell-start` / `app-shell-end`: the instructor app frame (sidebar, app bar, top bar, page bar, bottom nav). Its parameters are listed at the top of the file. Active values: today, students, log, hours, tickets, availability, profile.
  - `pay-*`: payment layout blocks. Area-specific partials are prefixed with their screen (`n3-card`, `n7-new-ticket`, `a6-profile-cards` …).

## Images

- `images/logo-full.png` (shown at 148×48) and `images/logo-star.svg` (32×32), referenced from pages as `../images/…`.
- Icons come from Lucide, not from image files.

## Pages

- One file per screen and per state, kebab-case, in `pages/`:
  - Sign-in: `a1-sign-in`, `a1-sign-in-error`, `a2-enter-code`, `a2-enter-code-wrong`, `a2-enter-code-expired`, `a2-enter-code-locked`, `a3-forgot-password`, `a3-forgot-password-error`, `a3-forgot-password-sent`, `a4-reset-password`, `a4-reset-password-mismatch`, `a4-reset-password-expired`, `a4-reset-password-success`.
  - Payment: `p1-student-id-lookup`, `p1-code-sent`, `p2-email-code`, `p2-email-code-wrong`, `p2-email-code-expired`, `p2-email-code-locked`, `p3-payment-summary`, `p3-another-amount`, `p4-payment-successful`, `p4-paid-in-full`, `p5-payment-not-completed`, `p5-cancelled`.
  - Instructor: `n1-today` (shown as Home), `n2-my-students`, `n3-student-card`, `n3-student-card-mark-complete`, `n4-log-lesson`, `n4-log-lesson-success`, `n5-lesson-history`, `n6-my-hours`, `n6-payout-history`, `n7-raise-ticket`, `n7-my-tickets`, `n7-ticket-detail`, `n7-ticket-detail-resolved`, `n7-ticket-detail-declined`, `n8-my-availability`, `n8-add-time-off`, `a6-my-profile`, `a6-my-profile-password-updated`, `a6-change-password`, `a6-change-password-wrong-current`.
- Links follow the prototype (relative `./page.html`). Forms use `action="./next-page.html"` with a submit button. No validation, nothing is saved.
- Semantic HTML: one `<h1>` per page, `<main>`, `<nav>`, `<header>`, real `<button>`/`<a>`/`<label>`/`<input>`/`<select>`, `<table>` for tables, alt text on images.
- Behaviour lives in `src/scripts/main.js`; pages only carry `data-*` and ARIA hooks, never inline scripts or `on…` attributes.
- Sheets and dialogs that have their own design state get their own page.
