# NYXO UI Design Foundations (Figma)

**Status:** Approved baseline for UI design planning (Layer 1 foundation).  
**Last updated:** 2026-12-17  
**Scope:** Web responsive product UI (public + authenticated + team workspace + moderation + platform admin + public pages). No code/spec implementation in this document.

## Purpose

This document defines the visual and interaction foundations needed to start and maintain NYXO interface design in Figma. It complements:

- `docs/design/ui-interface-inventory.md` (Layer 1: interface map/inventory)
- Layer 2 interface detailing (per-screen specs for Figma, to be produced next)

## Decision status

### Approved (source decisions)
- UI base direction: Shadcn-based component system (C2, issue #16)
- Accent: purple/iris `#8B5CF6` / `#A855F7` (C2)
- Typography: Space Grotesk (display) + system UI font (body) (C2)
- Theme: dark/light with tokenized variables; next-themes in product implementation (C2)
- Icons: Lucide (C2)
- Motion: CSS transitions with `prefers-reduced-motion` support (C2)
- Accessibility target: WCAG 2.1 AA, axe-core in CI + manual checklist (C2 / PRD)
- Branding: text logo "NYXO" + simple favicon (C2)
- Scope for this planning: full NYXO product (single target scope, not split into MVP/pilot/V2 labels)
- "Interfaces" for this phase: UI interfaces for Figma design (screens/flows/states/behaviors/feedback), not code interfaces

### Recommended (design baseline for Figma unless replaced)
The token values below are a recommended baseline aligned with approved decisions. They can be refined during visual exploration, but should keep the same semantic structure.

## Design direction

### Product personality
- Editorial + utilitarian + trustworthy production workspace
- Dark, information-dense, content-forward (series covers/artwork are visual heroes)
- Clear operational status and low ambiguity

### Principles
- Status clarity over decoration
- Strong hierarchy and scanability
- High density, but readable
- Destructive actions are explicit and confirmed
- Consistency across reading, production, QA, publishing, and moderation surfaces

### Reference note (MangaDex home)
Use MangaDex home as a **structural reference** for content discovery (sections and information density), not as a visual/branding copy.

## Color tokens

### Brand / accent (approved + recommended scale)
| Token | Value | Usage |
|---|---|---|
| `brand-iris-400` | `#A855F7` | Accent hover / highlight (approved accent reference) |
| `brand-iris-500` | `#8B5CF6` | Primary accent / CTA / active (approved) |
| `brand-iris-600` | `#7C3AED` | Pressed / strong accent (recommended) |
| `brand-iris-100` | `#F3E8FF` | Soft accent background (light) |
| `brand-iris-900` | `#2E1065` | Soft accent background (dark) |

### Neutral / surface tokens (recommended)
#### Dark (default)
| Token | Value | Usage |
|---|---|---|
| `bg` | `#0F1115` | App background |
| `bg-subtle` | `#151821` | Sidebar / secondary panels |
| `surface` | `#1B1F2A` | Cards / containers |
| `surface-elevated` | `#232836` | Modals / dropdowns |
| `border` | `#2E3445` | Default borders |
| `border-strong` | `#3B4358` | Strong dividers / active containers |
| `text` | `#F5F7FA` | Primary text |
| `text-muted` | `#B6BDCA` | Secondary text |
| `text-subtle` | `#8C94A6` | Tertiary/meta text |

#### Light
| Token | Value | Usage |
|---|---|---|
| `bg` | `#FAFAFC` | App background |
| `bg-subtle` | `#F3F4F8` | Sidebar / secondary panels |
| `surface` | `#FFFFFF` | Cards / containers |
| `surface-elevated` | `#FFFFFF` | Modals / dropdowns |
| `border` | `#DDE1EA` | Default borders |
| `border-strong` | `#C7CEDB` | Strong dividers / active containers |
| `text` | `#171A21` | Primary text |
| `text-muted` | `#5C6475` | Secondary text |
| `text-subtle` | `#737C8C` | Tertiary/meta text |

### Semantic tokens (recommended)
| Token | Value | Usage |
|---|---|---|
| `success` | `#22C55E` | Success states |
| `warning` | `#F59E0B` | Warning/caution |
| `danger` | `#EF4444` | Error/destructive |
| `info` | `#3B82F6` | Informational states |
| `focus-ring` | `#A855F7` | Keyboard focus ring |
| `overlay-dark` | `rgba(0,0,0,0.56)` | Modal overlay (dark) |
| `overlay-light` | `rgba(15,17,21,0.40)` | Modal overlay (light) |

### Color usage rules
- Use iris accent for primary CTAs, active navigation, focus, key links, and selected states (moderate use).
- Use semantic colors only for status/feedback, not decoration.
- Covers/artwork may be colorful; surrounding UI stays neutral.
- Never rely on color alone for meaning (always pair with label/icon/text).

## Typography

### Font families
- **Display/Headings:** Space Grotesk (600/700)
- **Body/UI:** System UI stack (`ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif`)
- **Mono (technical IDs/codes when needed):** system monospace

### Recommended type scale
| Style | Desktop | Mobile | Weight |
|---|---:|---:|---:|
| Display | 40/44 | 32/36 | 700 |
| H1 | 32/40 | 28/36 | 700 |
| H2 | 24/32 | 22/30 | 600 |
| H3 | 20/28 | 18/26 | 600 |
| Body | 16/24 | 16/24 | 400/500 |
| Body Sm | 14/20 | 14/20 | 400/500 |
| Caption | 12/16 | 12/16 | 400/500 |
| Label/Button | 14/20 | 14/20 | 500/600 |

### Typography rules
- Truncate long titles with ellipsis where layout density requires it.
- Preserve readable line lengths in long-form/legal text.
- Use consistent status labels and case style per component type.

## Layout, spacing, radius, elevation

### Breakpoints (Figma frames)
- 360 (mobile)
- 768 (tablet)
- 1024 (small desktop)
- 1280 (desktop)
- 1440 (wide desktop)

### Grid and container
- 4 columns (mobile), 8 (tablet), 12 (desktop)
- Gutters: 16 / 24 / 32
- Content max width: 1280–1440 depending on page type

### Spacing scale (4px base)
`4, 8, 12, 16, 24, 32, 40, 48, 64`

### Radius
- 4px: small chips/tags
- 6px: inputs/buttons
- 8px: cards
- 12px: modals/large panels

### Borders and elevation
- Border: 1px default, 2px focus/active
- Shadows/elevation: subtle only (`e0` none, `e1` card, `e2` popover, `e3` modal)

## Iconography, imagery, and media

- Icons: Lucide (line icons, consistent stroke)
- Icon sizes: 16 / 20 / 24
- Series/chapter cover ratio: 2:3 default
- User avatars: circle; team/group avatars: rounded square
- Image states: loading skeleton, missing cover fallback, broken image fallback
- Badges/language indicators: compact chips; do not rely on flags alone

## Component and state requirements (Figma library)

### Core components
- Navigation: topbar, sidebar, breadcrumbs, tabs, pagination, mobile drawer
- Actions: buttons (primary/secondary/ghost/destructive), icon button, split button, links
- Inputs: text, textarea, select, combobox/search, checkbox, radio, switch, date/time, file upload
- Display: card, table, list row, badge/chip, status tag, avatar, tooltip, progress, skeleton
- Feedback: toast, inline alert/banner, empty state, error state, modal, confirm dialog
- NYXO domain components: series cover card, chapter/update row, cover carousel, reader panel, asset grid, workflow board, QA annotation pin/thread, activity timeline, account standing/strike badge

### Required interaction states (when applicable)
`default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `error`, `selected`

## Motion and feedback

- Durations: 120ms (micro), 180–240ms (standard UI), 300ms max (large panels/modals)
- Easing: ease-out (enter), ease-in (exit)
- Motion purpose: orientation and feedback (not decoration)
- Reduced motion: disable non-essential transitions and keep instant feedback

## Accessibility and UX requirements

- WCAG 2.1 AA contrast target for text, icons, and controls
- Visible keyboard focus on all interactive elements
- Touch targets >= 44px on mobile
- Error states must include clear text and visual indication
- Never use color alone for status (QA/publish/blocking/moderation states)
- Keyboard support: navigation, modal focus trap, escape to close, reader/list arrow-key behavior where relevant
- Action labels must be explicit ("Approve release", not "OK")

## Content, language, and microcopy

- Default UI language: English (project convention)
- Product must support selected-language UI when language switching exists
- Figma copy should be written in EN and stress-tested with longer PT-BR strings
- Use consistent domain status labels (Draft, In Review, Approved, Published, Private, Public, Blocked, Scheduled, etc.)
- Legal/moderation/destructive action copy must be explicit and unambiguous

## Figma file organization (recommended)

### Pages
- `00 Cover & Index`
- `01 Foundations`
- `02 Components`
- `03 Patterns (States/Feedback)`
- `04 Public`
- `05 Auth+Account`
- `06 Reader+Library`
- `07 Team+Catalog+Production`
- `08 QA+Publish+Partners`
- `09 Moderation+Admin`
- `10 Billing+Notifications+AI`
- `99 Archive`

### Frame naming
`AREA-000_Screen_Name__Variant__Breakpoint__Theme`

Example: `PUB-001_Home__LoggedIn__Desktop__Dark`

### Required variants per screen (when applicable)
- Desktop / Mobile (and Tablet if composition changes)
- Dark / Light
- Logged out / Logged in (or role-specific)
- Loading / Empty / Error / No permission / Success / Partial

## Global state matrix (must be considered in every interface)

| Category | States/behaviors to include when applicable |
|---|---|
| Data | loading, skeleton, empty, empty+CTA, partial failure, paginated, end-of-list |
| Errors | inline field error, action error toast, section error, page error, retry, timeout/offline |
| Auth/permission | logged out, session expired, forbidden (403), feature disabled/flag off |
| Actions | success, confirmation, undo, in progress, double-submit protection, optimistic vs confirmed |
| Content | not found (404), removed/legal-blocked, private unavailable, scheduled |
| Forms | valid/invalid, dirty/pristine, autosave (if any), submit loading, field/global errors |
| Files | pending/uploading/success/failed, type/size validation, preview unavailable |
| Async/realtime | refreshing, version conflict, stale data, reconnecting |
| Responsiveness | desktop/tablet/mobile, collapsed nav, drawer/mobile sheet, touch vs keyboard |
| A11y/UX | visible focus, keyboard navigation, labels/ARIA, clear error text, reduced motion |
| Theme/i18n | dark/light/system, EN/PT-BR (or selected language), long-text truncation/expansion |
