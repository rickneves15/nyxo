# NYXO UI Interface Inventory (Layer 1)

**Status:** Approved (Layer 1)  
**Last updated:** 2026-12-17  
**Scope:** Full NYXO product UI planning for Figma (single complete product scope).  
**Applies to:** Web responsive UI (public + authenticated + team workspace + moderation + platform admin + public pages).

## Purpose

This is the master interface inventory for NYXO UI design. It defines **what interfaces exist** (screens, pages, modals, drawers, key states/flows) before Layer 2 per-screen detailing.

- **Layer 1 (this file):** navigation map + complete interface inventory with stable IDs
- **Layer 2 (next):** per-interface detailing (goal, actor, entry/exit, blocks, actions, data, states, variants, UX/a11y notes)

## Source / alignment

- Product scope and terminology: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Design direction (approved): C2 (`#16`), plus this planning session
- Figma foundations: `docs/design/ui-design-foundations.md`
- Home structural reference: MangaDex home (structural only, no visual/copy/implementation copy)

## Conventions

- **ID format:** `AREA-000`
- **Interface unit:** page/route, modal, drawer/panel, wizard/step flow, or a critical state screen with distinct composition
- **Each interface must consider (when applicable):** loading/skeleton, empty, error, no permission (403), not found (404), success/feedback, partial state, pagination/filters, desktop/mobile, dark/light
- **Roles:** Visitor, Reader, Scanlator, Team Member, Project Leader (series-scoped), Team Admin, Community Moderator, Platform Admin, Rights Holder/Publisher claimant

## Master navigation map (high level)

```text
NYXO (Web)
├── Public
│   ├── Home (discovery)
│   ├── Explore / Search / Rankings / Updates
│   ├── Series / Chapter (public) / Reader
│   ├── Public profiles (team/scanlator/group) [if enabled]
│   ├── Pricing / About / Contact / Support
│   └── Legal (Terms, Privacy, DMCA/TIDA, Content Policy, Transparency)
├── Auth & Account
│   ├── Login / Signup / Verification / Password reset
│   ├── Onboarding
│   ├── Account / Profile / Security / Sessions / Preferences
│   └── Notifications / Privacy / Blocks
├── Reader (authenticated)
│   ├── Continue reading
│   ├── Following / Updates feed
│   ├── Library (status/favorites/lists)
│   ├── History
│   └── Reader settings
├── Scanlation / Team
│   ├── Scanlator application
│   ├── Invites / Onboarding
│   ├── Team workspace
│   ├── Members / Roles / Series assignments
│   ├── Catalog operations
│   ├── Production (releases/board/tasks/assets)
│   ├── QA / Correction
│   ├── Publishing
│   └── Partnerships
├── Monetization
│   ├── Team subscription (B2B)
│   ├── Billing/invoices/extra seats
│   └── Reader premium/early access (paywall/management)
├── Trust & Safety / Moderation
│   ├── Reports (user/rights holder)
│   ├── Moderation/legal queue
│   ├── Case/audit/standing/strikes
│   ├── Counter-notice / timers
│   └── Transparency reports
├── Platform Admin
│   ├── Dashboard/operational health
│   ├── Users/applications/teams
│   ├── Global catalog/publishing
│   ├── Settings/feature flags
│   ├── Audit/logs
│   └── Integrations/webhooks/AI
└── System
    ├── 403/404/500/Offline/Maintenance
    ├── Global search / command palette
    ├── Toasts/banners/dialogs
    └── Upload/progress/session-expired
```

## Inventory by area

### A. Global / System (GLOB)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| GLOB-001 | App shell (authenticated layout) | Base structure (nav/topbar/sidebar/content) | Responsive collapse; active menu; badges; shell skeleton |
| GLOB-002 | Public shell | Structure for public pages | Public header/footer; auth CTAs; language/theme |
| GLOB-003 | Global topbar | Search, quick actions, account, notifications | Suggestions; user menu; logged in/out; loading |
| GLOB-004 | Global search / command palette | Find series, chapters, teams, releases, users, actions | Empty; no results; grouped results; keyboard; recent |
| GLOB-005 | Notification center (drawer/page) | View in-app notifications | Read/unread; mark all read; empty; error; pagination |
| GLOB-006 | Toasts/snackbars | Immediate feedback | Success/error/warning/info; undo action; queue |
| GLOB-007 | System banners | Global notices (maintenance, verification, pending actions) | Dismissible/persistent; severity; action link |
| GLOB-008 | Destructive confirmation dialog | Confirm sensitive actions | Confirm loading; double-submit guard; risk copy |
| GLOB-009 | Session expired / re-auth modal | Recover session without losing context | Re-login; cancel; failure; return path preserved |
| GLOB-010 | 403 Forbidden page | Access denied | Generic reason; back/login/request access CTA |
| GLOB-011 | 404 Not found page | Missing resource | Home/search CTA; chapter-removed variant |
| GLOB-012 | 500 / unexpected error page | Generic failure | Retry; support code; reported state |
| GLOB-013 | Offline / network failure page | No connection | Retry; offline detected; cached/local state |
| GLOB-014 | Maintenance / unavailable page | Planned or unplanned downtime | ETA/status; contact link |
| GLOB-015 | Language selector | Change UI language | Current language; fallback; persistence |
| GLOB-016 | Theme selector (dark/light/system) | Change theme | Persistence; system default; contrast preserved |
| GLOB-017 | Global uploader (component/modal) | File uploads with progress | Queue; progress; per-file success/error; retry; cancel; type/size validation |
| GLOB-018 | Media/image viewer | Preview/zoom assets | Zoom; navigation; load error; loading |
| GLOB-019 | Standard list/table pattern | Admin/ops listings | Empty; loading; error; search; filters; sort; bulk select; pagination |
| GLOB-020 | Advanced filters drawer/modal | Refine listings | Apply/clear; active filter count; persisted state |

### B. Public / Discovery / Home (PUB)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| PUB-001 | Public home (MangaDex-inspired structure) | Discover content and enter product | Dynamic sections; skeleton; per-section empty/error; logged in/out |
| PUB-002 | Public header/nav | Navigate public areas | Search; user menu; mobile menu; login/signup CTAs |
| PUB-003 | Hero / featured carousel | Highlight featured series/chapters | Carousel; no data; prev/next; optional autoplay; indicators |
| PUB-004 | Latest updates section | Show recent chapter updates | Cards/list; language filter; empty; loading; view more |
| PUB-005 | Popular / trending section | Popularity discovery | Ranking period; empty; error |
| PUB-006 | Recommended / editorial picks section | Curated discovery | Empty; fallback; editorial badge |
| PUB-007 | Recently added section | New series | Cards; empty; pagination/carousel |
| PUB-008 | Continue reading section (personalized) | Resume reading | Logged-in only; empty; progress; explore CTA |
| PUB-009 | Following / your feed section (summary) | Followed series updates | Logged-in; empty; follow CTA |
| PUB-010 | Scanlation/team CTA section | Attract creators/teams | Apply/create team CTA; already-member state |
| PUB-011 | Recent activity/comments section (optional) | Activity/social proof | Feature toggle; empty; moderated state |
| PUB-012 | Public footer | Institutional/legal navigation | Legal/contact/social links; language; status |
| PUB-013 | Explore series page | Browse public catalog | Grid/list; filters; sorting; pagination; empty |
| PUB-014 | Search results page | Search catalog/content | Tabs (series/chapters/teams); no results; recents; suggestions |
| PUB-015 | Latest updates page (full list) | Full updates feed | Filters (language/team/date); density; loading |
| PUB-016 | Popular / rankings page | Metric-based discovery | Period; category; empty |
| PUB-017 | Series page (public) | View series details and chapters | Cover/metadata; chapters; releases by language/team; follow/favorite; empty |
| PUB-018 | Chapter/release page (public) | Choose release/team to read | Release selector; availability status; read CTA; blocked/unavailable |
| PUB-019 | Public team/group profile | Team identity and releases | Series/releases; empty; social links; follow (if enabled) |
| PUB-020 | Public scanlator/user profile (if public) | Public profile and contributions | Privacy state; empty; no permission |
| PUB-021 | About page | Product explanation | Institutional content; CTA |
| PUB-022 | Pricing page | Plan comparison (B2B/reader) | Monthly/annual toggle; FAQs; CTA; featured plan |
| PUB-023 | Contact/support page | Contact channel | Form; success; error; categories |
| PUB-024 | Status/availability page (public) | Platform status | Operational/degraded/incident; short history |
| PUB-025 | Terms of use page | Legal terms | Version/date; section navigation |
| PUB-026 | Privacy policy page | Privacy information | Version/date; cookies/data sections |
| PUB-027 | Content policy / DMCA / TIDA page | Rules and reporting channels | Report CTA; rights-holder instructions; SLA info |
| PUB-028 | Transparency report page | Public reports | Period; metrics; download/view |
| PUB-029 | Public report/claim form page | Submit report/request | Wizard; attachments; validation; success with protocol; error |
| PUB-030 | Report protocol tracking page | Check case status | Code/email lookup; status; timeline; no access |

### C. Auth / Account / Preferences (AUTH)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| AUTH-001 | Login | Sign in | Invalid credentials; loading; return path; reset/signup links |
| AUTH-002 | Signup (reader) | Create account | Validation; password strength; terms; success; existing email |
| AUTH-003 | Email verification | Confirm account | Pending; resend; invalid/expired token; success |
| AUTH-004 | Forgot password | Request reset | Email sent; error; rate limit |
| AUTH-005 | Reset password | Set new password | Invalid/expired token; success; strength |
| AUTH-006 | Re-authentication / expired session | Confirm identity | Preserves route; error; logout |
| AUTH-007 | Initial user onboarding | Basic profile setup | Language/theme; interests; skip; save |
| AUTH-008 | Account settings overview | Settings hub | Side navigation; saved state |
| AUTH-009 | Edit profile | Update profile data | Avatar upload; validation; success/error |
| AUTH-010 | Account security | Password/2FA/sessions | Password change; 2FA (if enabled); alerts |
| AUTH-011 | Active sessions | Manage devices | Session list; revoke one; revoke all; current session |
| AUTH-012 | Appearance/language preferences | Theme and language | System/dark/light; language; preview |
| AUTH-013 | Notification preferences | Channels and event types | In-app/email/push toggles; granularity; save |
| AUTH-014 | Privacy and visibility | Control profile/history visibility | Public/private profile; history; export (if any) |
| AUTH-015 | Account/data danger zone | Deactivate/delete/export | Strong confirmation; impact; cooldown |
| AUTH-016 | Received invites | Accept/decline team invites | Pending/expired/accepted; role details |
| AUTH-017 | Active team/context switcher | Select working team | No teams; multiple teams; last used; search |

### D. Reader (READ)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| READ-001 | Chapter reader (paged RTL) | Read paged manga | Pagination; preload; zoom; fullscreen; image error; loading |
| READ-002 | Chapter reader (vertical long strip) | Read continuous scroll | Lazy load; anchors; progress; partial image failure |
| READ-003 | Chapter reader (paged LTR / western) | Read paged LTR | Same as paged with reversed direction |
| READ-004 | Reader overlay/topbar | Quick navigation/actions | Auto-hide; mouse/touch reveal; compact state |
| READ-005 | Chapter/page selector | Navigate within series/release | Chapter list; current page; jump; unavailable |
| READ-006 | Release/team/language selector | Switch reading release | Available releases; unavailable/blocked; preserve position when possible |
| READ-007 | Reader settings panel | Customize reading experience | Mode; direction; fit; gap; zoom; background; persistence |
| READ-008 | End-of-chapter screen | Next action | Next/previous; back to series; recommend; follow |
| READ-009 | Chapter unavailable/blocked state | Explain restriction | Generic reason (legal/private/removed); back CTA |
| READ-010 | Reader error state | Loading failure handling | Retry image/page; reload chapter |
| READ-011 | Chapter comments/reactions (if enabled) | Engagement | Empty; moderation; login required; pagination |
| READ-012 | Report chapter issue | Quality/content reporting | Issue type (translation/image/broken/legal); success; optional attachment |

### E. Library / History / Following (LIB)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| LIB-001 | Library overview | Manage saved series | Status tabs; empty; filters; sorting; grid/list |
| LIB-002 | Library status filter view | View by reading status | reading/on_hold/plan_to_read/dropped/completed/re_reading |
| LIB-003 | Favorites | Access favorites | Empty; remove; sorting |
| LIB-004 | Custom lists | Organize series | Create/edit/delete list; empty; counters |
| LIB-005 | Custom list detail | Manage list items | Add/remove series; reorder; empty |
| LIB-006 | Reading history | Resume reading history | Date groups; remove item; clear history; empty |
| LIB-007 | Following series | Manage follows | Empty; unfollow; per-series notification settings |
| LIB-008 | Followed updates feed | New chapters from followed series | Filters; empty; loading; mark seen |
| LIB-009 | Continue reading list (full) | Resume progress | Progress by series/chapter; remove; empty |
| LIB-010 | "Add to library/list" modal | Quick action from series page | Status; favorite; lists; save; feedback |

### F. Scanlator Application / Invites (SCAN)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| SCAN-001 | "Become a scanlator" landing | Explain process | Apply CTA; requirements; current status |
| SCAN-002 | Scanlator application form | Submit application | Validation; portfolio/links; languages; roles; success |
| SCAN-003 | Application status page | Track review | Pending/approved/rejected; reason; reapply when allowed |
| SCAN-004 | Reapply application | Resubmit | Cooldown block; prefill data; success |
| SCAN-005 | Team invite acceptance | Join team | Accept/decline; expired; role/scope |
| SCAN-006 | Team member onboarding | Workspace first steps | Checklist; permissions; tour; skip |

### G. Team Workspace (TEAM)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| TEAM-001 | Team dashboard | Operational overview | Metrics; queues; active releases; empty; no permission |
| TEAM-002 | Create team | Create workspace | Validation; slug/name; success |
| TEAM-003 | Team settings | Manage team data | Profile; branding; links; save |
| TEAM-004 | Team members | Manage members | Search/filter; roles; remove; pending invites |
| TEAM-005 | Invite member | Send invite | Email/user; role; expiration; success/error |
| TEAM-006 | Team roles and permissions | Define access | Permission matrix; conflicts; save |
| TEAM-007 | Series assignments (Project Leader) | Assign series responsibilities | Series scope; add/remove; history |
| TEAM-008 | Internal work groups (if used) | Organize members | Create/edit; empty |
| TEAM-009 | Team activity/audit page | Track actions | Actor/action filters; empty; export (if any) |
| TEAM-010 | Team notification settings | Alert rules | Events; channels; recipients |

### H. Catalog Operations (CAT)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| CAT-001 | Series list (workspace/admin) | Manage catalog | Search/filters; public/private status; empty |
| CAT-002 | Create series | Register series | Metadata; validation; cover upload; success |
| CAT-003 | Edit series | Update metadata | Save; conflicts; preview |
| CAT-004 | Series detail (management) | Editorial/ops view | Chapters; releases; relationships; status |
| CAT-005 | Chapter management | Create/order/edit chapters | Numbering; duplicate; empty; bulk actions |
| CAT-006 | Create/edit chapter | Maintain canonical chapter | Title/number/volume; validation |
| CAT-007 | Series relationships | Connect related series | Relation type; series search; remove |
| CAT-008 | Cover/editorial assets management | Manage series images | Upload; crop/preview; active/inactive |
| CAT-009 | Series publication/visibility (admin/platform) | Make series public/private | Confirmation; permission; impact |
| CAT-010 | Metadata import/migration (future/ops) | Speed up catalog setup | Preview; row errors; dry-run |

### I. Production / Releases / Tasks / Assets (PROD)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| PROD-001 | Releases list (team/series) | Track production | Status/assignee/series filters; empty |
| PROD-002 | Create release | Start chapter release work | Chapter/language/team selection; duplicate; success |
| PROD-003 | Workflow board / kanban | Visualize production flow | Stage columns; drag/drop; blockers; empty |
| PROD-004 | Release detail (workspace) | Centralize release work | Summary; stage; tasks; assets; activity; status |
| PROD-005 | Release timeline/activity | Audit events | Filters; system comments; empty |
| PROD-006 | Task management | Create/edit/assign tasks | Status; assignee; due date; page/range; bulk |
| PROD-007 | Task detail | Execute and update task | Checklist; comments; attachments; status transitions |
| PROD-008 | Asset upload (modal/page) | Upload production files | Asset type; validation; progress; retry; version conflict |
| PROD-009 | Asset/page grid | View/manage pages | Thumb grid; reorder; selection; preview; missing; errors |
| PROD-010 | Asset/page preview | Inspect file | Zoom; metadata; version; replace; download |
| PROD-011 | Asset version comparison | Validate changes | Side-by-side/slider; metadata; select current |
| PROD-012 | Release assignees management | Define responsible members | Stage roles; permission conflict; save |
| PROD-013 | Workflow configuration (template/team) | Define process stages | Stages; order; QA required; validation |
| PROD-014 | Release blockers/impediments | Signal problems | Create blocker; resolve; impact on progress |
| PROD-015 | Empty/no releases state | Guide start | Create release CTA; import/create chapter |

### J. QA / Review / Correction (QA)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| QA-001 | QA queue | View releases waiting for review | Priority; filters; SLA; empty |
| QA-002 | Release review screen (QA) | Review pages and decide | Approve/reject; blockers; assets loading |
| QA-003 | Page viewer with annotations | Comment on page/point | Create/edit/resolve annotation; threads; zoom |
| QA-004 | QA checklist panel | Standardize review | Required items; pending; pass/fail |
| QA-005 | Rejection modal | Record reason and actions | Required reason; affected stages/tasks; confirmation |
| QA-006 | Approval modal | Confirm release for publishing | Pending checks summary; confirmation; success |
| QA-007 | QA/review history | Trace review decisions | Cycles; reopenings; actors; timestamps |
| QA-008 | Published release correction flow | Submit correction | Select assets/pages; reason; submit to re-QA |
| QA-009 | Correction before/after comparison | Validate correction | Visual diff; metadata; approve/reject |
| QA-010 | QA-blocked state | Prevent publishing | Reason; pending items; resolve CTA |

### K. Publishing (PUBL)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| PUBL-001 | Release publishing panel | Publish/review publication | Pre-checks; status; permissions |
| PUBL-002 | Publish now (private/public) | Make release available | Visibility selection; confirmation; success/error |
| PUBL-003 | Schedule publication | Schedule release | Date/time/timezone; conflicts; cancel schedule |
| PUBL-004 | Publication/version history | View publication events | Published/unpublished/restored; actor; time |
| PUBL-005 | Unpublish/remove release | Withdraw access | Reason; impact; destructive confirmation |
| PUBL-006 | Restore release/publication | Revert removal | Eligibility; confirmation; audit |
| PUBL-007 | Availability settings (early access/premium) | Define access window | Public/premium/early access; dates; rule conflicts |
| PUBL-008 | Post-publish success state | Confirm outcome | Links; copy URL; next steps |

### L. Team Partnerships (PART)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| PART-001 | Partnerships list | Manage team partnerships | Active/pending/closed; empty |
| PART-002 | Request partnership | Create proposal | Target team; series/scope; message; validation |
| PART-003 | Partnership detail | View terms and status | Scope; permissions; history; actions |
| PART-004 | Approve/decline partnership inbox | Respond to request | Accept/decline; reason; confirmation |
| PART-005 | Partnership series scope | Define shared access | Series selection; limits; save |
| PART-006 | Revoke/end partnership | End collaboration | Destructive confirmation; impact; audit |

### M. Moderation / Trust & Safety / Legal Ops (MOD)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| MOD-001 | Reports/cases queue | Operational triage | Type/SLA/status filters; priority; empty |
| MOD-002 | Case detail | Investigate report | Evidence; timeline; affected content; actions |
| MOD-003 | Moderation action modal | Apply action | Block release; warning; strike; suspend; required reason |
| MOD-004 | Account/team standing panel | View violation history | Current level; strikes; expiration; history |
| MOD-005 | Counter-notice flow | Receive contestation | Legal validation; attachments; deadline; confirmation |
| MOD-006 | Timer/SLA management | Track deadlines | Counters; overdue; next SLA; alerts |
| MOD-007 | Legal/policy block-removal flow | Handle DMCA/TIDA | Release-level scope; notification; restoration |
| MOD-008 | User/rights-holder communication | Send case updates | Templates; preview; send log |
| MOD-009 | Transparency report admin builder | Create public report | Period; metrics; review; publish |
| MOD-010 | Moderation action audit | Traceability | Who/what/when; filters; export |

### N. Platform Admin (ADM)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| ADM-001 | Admin dashboard | Platform health/operations | KPIs; queues; alerts; errors |
| ADM-002 | User management | Administer accounts | Search; status; suspend/ban; reset; audit |
| ADM-003 | User detail (admin) | 360 user view | Profile; teams; standing; sessions; actions |
| ADM-004 | Scanlator application management | Approve/reject applications | Queue; detail; reason; history |
| ADM-005 | Team management | Administer teams | Status; members; ownership; actions |
| ADM-006 | Global series/chapter management | Global editorial operations | Search; edit; visibility; merge/duplicates (if any) |
| ADM-007 | Reports management (admin view) | Escalation/oversight | SLA; assignment; override |
| ADM-008 | Platform settings | Global rules | Limits; toggles; maintenance; save |
| ADM-009 | Feature flags / rollout | Control feature rollout | Environments; percentage; enable/disable; audit |
| ADM-010 | Global logs/audit | Investigate events | Filters; event detail; export |
| ADM-011 | Integrations/webhooks | Configure integrations | Endpoints; secret; test; retries; logs |
| ADM-012 | Queue/jobs/storage health | Technical operations UI | Status; errors; reprocess; alerts |

### O. Billing / Monetization (BILL)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| BILL-001 | Plans page (public/app) | Compare plans | B2B team; reader premium; cycle toggle; CTA |
| BILL-002 | Team checkout/subscription | Subscribe to B2B plan | Stripe; success/failure; loading; taxes/amounts |
| BILL-003 | Team subscription management | Manage current plan | Upgrade/downgrade/cancel; renewal; state |
| BILL-004 | Extra members / seats | Adjust seat count | Price calculation; confirmation; limit |
| BILL-005 | Invoices and payments | Financial history | Paid/failed/pending; download; retry |
| BILL-006 | Payment methods | Update card | Success/error; default; remove |
| BILL-007 | Paywall / premium access (reader) | Block/offer premium content | Benefits; subscribe CTA; already subscribed |
| BILL-008 | Reader subscription management | Manage premium | Cancel/reactivate; period; history |
| BILL-009 | Early access / access window | Explain availability | Countdown; date/time; eligibility |
| BILL-010 | Billing failure state | Recover payment | Action required; grace period; blocked access |

### P. Notifications / In-app Communication (NOTIF)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| NOTIF-001 | Notifications inbox (page) | View all notifications | Filters; read/unread; empty; pagination |
| NOTIF-002 | Notification detail/context | Open target action | Deep link; expired; no permission |
| NOTIF-003 | Notification preferences (user) | Configure delivery | Event/channel granularity |
| NOTIF-004 | Notification preferences (team) | Configure team alerts | Operational events; recipients |
| NOTIF-005 | System announcements center | Product/platform announcements | Read/unread; priority |

### Q. AI / OCR / Translation (AI) (future-capable UI entry points)
| ID | Interface | Primary purpose | Key states/behaviors/feedback |
|---|---|---|---|
| AI-001 | AI assistance panel in workspace | Access AI tools | Enabled/disabled; permission; limits/cost |
| AI-002 | Page OCR | Extract text from pages | Page selection; progress; review result; error |
| AI-003 | Translation suggestion | Generate text suggestion | Source/target language; accept/edit; human-review warning |
| AI-004 | AI action history | Trace usage | Who/when/input/output; filters |
| AI-005 | AI settings (team/admin) | Control usage and limits | Enable by team; limits; consent; logs |

## Global state matrix (applies to all interfaces)

| Category | Must be considered when applicable |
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

## Coverage check by role

- **Visitor:** PUB-001..030, AUTH-001..005, public GLOB states
- **Reader:** READ-001..012, LIB-001..010, AUTH-006..015, BILL-007..010
- **Scanlator/Member/PL/Team Admin:** SCAN-001..006, TEAM-001..010, CAT-001..010, PROD-001..015, QA-001..010, PUBL-001..008, PART-001..006, BILL-001..006, AI-001..005
- **Moderator/Platform Admin:** MOD-001..010, ADM-001..012, PUB-027..030
- **Rights holder / publisher claimant:** PUB-027..030, MOD-005/007/008 (operational side)

## Next step (Layer 2)

Start Layer 2 detailing with **Home (PUB-001 to PUB-012)** using the approved template in `docs/design/ui-design-foundations.md`.
