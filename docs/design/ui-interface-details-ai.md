# NYXO UI Interface Details — AI / OCR / Translation (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** AI / OCR / Translation (`AI-001` to `AI-005`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Production/QA context: `docs/design/ui-interface-details-production.md`, `docs/design/ui-interface-details-qa-review-correction.md`
- Team/admin context: `docs/design/ui-interface-details-team-workspace.md`, `docs/design/ui-interface-details-platform-admin.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`AI-001` to `AI-005`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shell, dialogs, toasts, banners, upload/progress, permission/empty/error states).

## Global notes (AI/OCR/Translation area)

- **Purpose:** assist scanlation workflow (OCR, translation suggestion, text assistance) without replacing human review/responsibility.
- **Scope boundary (UI):** UI entry points, controls, previews, confirmations, limits/cost visibility, history, and settings. No model/provider implementation decisions.
- **Human-in-the-loop:** AI output is always a suggestion/draft; users must review before applying to release content.
- **Permissions:** available only in allowed workspace contexts (team members with relevant permissions; configured by team/admin settings).
- **Safety/copy:** clear labels “AI suggestion”, “Review required”; avoid implying factual certainty.
- **Data/limits visibility:** show usage limits, quota/cost warnings, and when AI is disabled by policy/team/admin.

## AI-001 — AI Assistance Panel (Workspace)

### Goal
Provide a contextual entry point for AI tools inside production/QA workflows.

### Who can access
- Authenticated team members with AI-enabled permissions in a team workspace.

### Entry / exit
- **Entry:** release editor/production workspace actions (`PROD-006`/`PROD-009`), QA/review context where enabled.
- **Exit:** close panel; open OCR (`AI-002`), translation suggestion (`AI-003`), or AI history (`AI-004`).

### Main UI blocks / sections
- Panel header (AI Assistance, context: series/chapter/release/page)
- Tool cards/actions (OCR page/text extraction, Translation suggestion, future tools slot)
- Context summary (selected pages/language/source-target)
- Usage/limit indicator (quota/cost/remaining) when applicable
- Policy notice (“AI suggestions require human review”)
- Disabled-state explanation block (when unavailable)

### Primary / secondary actions
- **Primary:** Choose an AI tool (OCR or Translation suggestion).
- **Secondary:** View history; open settings (if permitted); close panel.

### Business data shown
- Current workspace context (release/chapter/pages)
- Tool availability
- Usage/limits/cost indicator (business-level)
- Permission/policy status

### States (required)
- **Loading:** panel/tools availability loading.
- **Empty:** no tool available for current context (with reason).
- **Error:** failed to load AI availability/limits.
- **No permission:** panel visible but actions disabled or access denied message.
- **Success:** tools available and selectable.
- **Partial:** one tool unavailable (e.g., OCR available, translation disabled).

### Responsive / behavioral variants
- **Desktop:** right-side drawer/panel.
- **Mobile:** bottom sheet/full-screen panel.
- **Dark/light:** clear status colors and focus states.

### UX / accessibility notes
- Disabled tools must include reason text (not color/disabled-only).
- Keep panel contextual; avoid forcing users to leave release workflow.

## AI-002 — Page OCR

### Goal
Extract text from selected chapter pages/images to speed up editing/translation workflows.

### Who can access
- Team members with AI/OCR permission in an allowed workspace.

### Entry / exit
- **Entry:** AI panel (`AI-001`), production page/assets context (`PROD-009`).
- **Exit:** return to panel/editor with extracted text result.

### Main UI blocks / sections
- Source selector (chapter/release pages, selected page thumbnails)
- OCR options (language hint, region/page scope) **Recommended minimal**
- Run OCR action
- Progress/status area (per page)
- Result viewer (extracted text, confidence/warnings if available as UI concept)
- Apply/copy actions (copy text / insert to editor) with human-review confirmation

### Primary / secondary actions
- **Primary:** Run OCR.
- **Secondary:** Select pages; copy result; insert into editor; retry failed page.

### Business data shown
- Selected pages
- OCR job status/progress
- Extracted text output
- Warnings (low confidence/unreadable areas) if available
- Context (release/chapter)

### States (required)
- **Loading:** OCR in progress (page-level progress).
- **Empty:** no pages selected / no text detected.
- **Error:** OCR failure (global or per-page) with retry.
- **No permission:** OCR disabled by role/policy.
- **Success:** text extracted and ready to review/copy/apply.
- **Partial:** some pages succeeded, others failed/no text.

### Responsive / behavioral variants
- **Desktop:** page selector + result side-by-side.
- **Mobile:** step-based (select pages -> run -> review result).
- **Dark/light:** result text area readable in both themes.

### UX / accessibility notes
- Show “extracted text may contain errors” notice.
- Applying to editor should be reversible (undo expectation noted in UI).
- Per-page status uses icon + text.

## AI-003 — Translation Suggestion

### Goal
Generate a translation draft/suggestion for selected text or page OCR output.

### Who can access
- Team members with AI translation permission in an allowed workspace.

### Entry / exit
- **Entry:** AI panel (`AI-001`), OCR result (`AI-002`), text editor context.
- **Exit:** return to editor with accepted/edited suggestion.

### Main UI blocks / sections
- Source input (selected text / OCR output / manual paste)
- Language selectors (source, target)
- Tone/style options (optional/recommended minimal) and glossary hint (optional)
- Generate action
- Suggestion output panel (editable)
- Compare view (source vs suggestion) **Recommended**
- Apply/insert/copy actions
- Human-review warning

### Primary / secondary actions
- **Primary:** Generate suggestion.
- **Secondary:** Edit suggestion; regenerate; copy; insert into editor.

### Business data shown
- Source and target language
- Input text
- Suggested translation
- Generation status
- Context (series/chapter/release)

### States (required)
- **Loading:** generating suggestion.
- **Empty:** no source text provided.
- **Error:** generation failure / unsupported language / limit reached.
- **No permission:** translation disabled by role/policy.
- **Success:** suggestion generated.
- **Partial:** partial output or truncated result (with warning).

### Responsive / behavioral variants
- **Desktop:** source/suggestion split view.
- **Mobile:** stacked tabs (Source / Suggestion).
- **Dark/light:** maintain contrast in text diff/compare areas.

### UX / accessibility notes
- “AI suggestion” label always visible near output.
- Do not auto-apply generated text without explicit user action.
- Preserve user edits if regenerating (confirmation recommended).

## AI-004 — AI Action History

### Goal
Provide traceability for AI usage in team/workspace contexts.

### Who can access
- Team Admin/Project Leader; users can see own actions where permitted (**Recommended**).

### Entry / exit
- **Entry:** AI panel (`AI-001`), team/admin settings.
- **Exit:** related release/page context or settings.

### Main UI blocks / sections
- Filters (date, actor, action type, series/release, status)
- History table/list (time, actor, tool, context, status, usage/cost indicator)
- Detail drawer (input summary, output summary, applied/not applied)

### Primary / secondary actions
- **Primary:** Review/filter history.
- **Secondary:** Open related context; export (optional).

### Business data shown
- Actor
- AI tool/action type (OCR/translation)
- Target context (series/chapter/release/page)
- Timestamp
- Status/result
- Usage/cost/limit metadata (business-level)

### States (required)
- **Loading:** skeleton/table loading.
- **Empty:** no AI actions yet.
- **Error:** load failure.
- **No permission:** restricted to authorized roles.
- **Success:** history rendered.
- **Partial:** some detail fields unavailable.

### Responsive / behavioral variants
- **Desktop:** table + detail drawer.
- **Mobile:** cards + detail screen.

### UX / accessibility notes
- Show summaries by default; avoid exposing unnecessary sensitive raw content.
- Clear status labels (success/failed/partial/applied).

## AI-005 — AI Settings (Team/Admin)

### Goal
Control AI feature availability, limits, and policy visibility.

### Who can access
- Team Admin (team-level), Platform Admin (platform-level/global defaults).

### Entry / exit
- **Entry:** team settings (`TEAM-003`), platform admin settings (`ADM-008`/`ADM-009` area).
- **Exit:** save/back to settings.

### Main UI blocks / sections
- Scope selector (platform default / team override) where applicable
- Feature toggles (OCR, translation suggestions)
- Limits/quotas (usage caps, cost threshold warnings) **Recommended UI-level**
- Permission/role scope (who can use)
- Data/consent/policy notice area
- Audit/log link (`AI-004` / admin logs)

### Primary / secondary actions
- **Primary:** Save AI settings.
- **Secondary:** Reset to defaults; view history/logs.

### Business data shown
- Feature enablement
- Limits/thresholds
- Role permissions scope
- Policy/consent status
- Last updated by/time

### States (required)
- **Loading:** settings load.
- **Empty:** no overrides configured (defaults apply).
- **Error:** save/load failure.
- **No permission:** read-only or hidden by role.
- **Success:** settings saved.
- **Partial:** some toggles saved / others failed.

### Responsive / behavioral variants
- **Desktop:** sectioned settings form.
- **Mobile:** stacked sections/cards.
- **Dark/light:** toggle and warning styles consistent.

### UX / accessibility notes
- Disabling a tool should explain impact on workspace UI.
- Limit warnings must be understandable and non-technical.
- Sensitive policy toggles require confirmation.

## Cross-interface behavior checklist (AI)

- AI is assistive only; human review required before applying content.
- AI entry points are contextual to production/QA workflows.
- Disabled/limited states are explicit (reason + next action).
- Usage/history provides traceability for team/admin.
- Desktop/mobile and dark/light variants are required in Figma.
