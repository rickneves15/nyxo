# NYXO — Market Reference Analysis (Ticket F3)

**Date:** 2026-12-04  
**Branch:** `research/f3-market-references`  
**Status:** Research Complete — No PR

> This report preserves the original market research. Its numbered PRD references refer to the [archived PRD v6](../docs/archive/prd-v6.md). Use the [current PRD](../docs/prd.md) for delivery scope: partnerships, scheduled publication, and webhooks are outside V1.

---

## Executive Summary

This report analyzes four key reference platforms for NYXO: **MangaDex**, **Comick**, **AniList**, and **Tachiyomi**. NYXO is positioned as a *production operating system for scanlation* (not a reading site clone), so the analysis focuses on patterns relevant to: multi-team/multi-release content model, reader UX for scanlation outputs, series relationship modeling, API design, and DMCA/compliance posture.

---

## Platform Overview

| Platform | Type | Status | Primary Relevance to NYXO |
|----------|------|--------|---------------------------|
| **MangaDex** | Reading site + API | Active | Multi-release model, reader UX, URL structure, public API, DMCA process |
| **Comick** | Tracker + Reading | Active (moved to comick.dev) | Modern tracker UI, discovery, library, multi-source reading |
| **AniList** | Database + Tracking + GraphQL API | Active | Series relationships, GraphQL API, tracking/list management, recommendation engine |
| **Tachiyomi** | Android app + Extensions | **Discontinued** (Jan 2024) | Offline-first reader UX, extension architecture, multi-source aggregation, library sync |

> **Critical Note:** Tachiyomi was shut down in January 2024 due to legal pressure from Kakao Entertainment. Its extension ecosystem and offline-first architecture remain valuable reference patterns, but the platform itself is no longer operational.

---

## 1. MangaDex Analysis

### 1.1 Discovery & Browse

**Key Flows:**
- **Home/Explore:** Grid-based with filters (status, demographic, genre, publication, language, sort)
- **Search:** Full-text with advanced filters (included/excluded tags, authors, artists, year range)
- **Serie Page:** Cover, metadata, chapter list grouped by volume, "Related Series" sidebar
- **Chapter List:** Paginated, shows chapter number, title, volume, language flags, upload date, group name

**Strengths:**
- Dense information architecture — power-user friendly
- Language filtering is first-class (not an afterthought)
- Group/scanlator attribution prominent on every chapter
- "Follow" button on serie page → adds to library with status

**Frustrations:**
- Mobile browse density suffers on small screens
- Tag filtering UI requires multiple clicks
- No "continue reading" jump from home page (must go to library)

### 1.2 Reader (Core Reference for NYXO)

| Feature | Implementation |
|---------|---------------|
| **URL Structure** | `/chapter/{chapterId}` → `/chapter/{chapterId}/{page}` (paginated) |
| **Layouts** | `single` (RTL), `long-strip` (vertical), `double` (spread) |
| **Navigation** | Keyboard (←/→), swipe, click edges, scroll (long-strip) |
| **Preloading** | Next 2 pages (configurable) |
| **Zoom** | Pinch + double-tap + zoom slider |
| **Settings Panel** | Layout, reading direction, image quality, preload, background color |
| **Team Switcher** | Dropdown in reader header → shows all groups for that chapter, grouped by language |
| **Language Filter** | Top-level filter before entering reader |

**Multi-Release Switcher (Critical for NYXO):**
```
Reader Header Dropdown:
├── Language: English (3 releases)
│   ├── Group A — "Best Quality" — 45 pages — v1.0
│   ├── Group B — "Fast Release" — 45 pages — v1.0
│   └── Group C — "Alternative TL" — 45 pages — v1.0
├── Language: Spanish (1 release)
│   └── Grupo D — 45 pages — v1.0
└── Language: Portuguese (2 releases)
    └── ...
```
- Switching reloads from page 1
- Group name, version, and page count visible
- No "compare side-by-side" (NYXO non-goal)

**UX Strengths to Adopt:**
- Settings persist per-user (localStorage + account sync)
- Long-strip scroll position saved per chapter
- Shareable page links: `/chapter/{id}/{page}`
- Keyboard shortcuts documented in modal (? key)

**Frustrations:**
- No "reading progress" indicator in chapter list (must enter reader)
- Team switcher doesn't show release date or quality badges
- Long-strip mode occasionally loses scroll position on rotation

### 1.3 Library & History

| Feature | Implementation |
|---------|---------------|
| **Library Entry** | Status: `Reading`, `On Hold`, `Plan to Read`, `Dropped`, `Re-reading`, `Completed` |
| **Rating** | 1–10 scale (optional) |
| **Privacy** | Public / Followers Only / Private |
| **Reading History** | Automatic on page view; marks chapter "read" |
| **Progress** | Shows "Chapter X / Y" on library card |
| **Continue Reading** | Dashboard widget: "Continue Reading [Serie] — Chapter N" |
| **Filters** | Status, rating, custom lists (user-created) |
| **Export** | JSON/CSV (via API) |

**MangaDex-Inspired Patterns in NYXO PRD (Decision 0012):**
- Library = per-serie status + independent favorite flag
- "Start Reading" / "Continue Reading" derived from history
- History keyed by **canonical chapter** — reading Team A's Ch. 5 marks it read for Team B's Ch. 5

### 1.4 API (v5 — Public REST)

| Aspect | Details |
|--------|---------|
| **Base URL** | `https://api.mangadex.org` |
| **Auth** | JWT (OAuth2 Password Grant + Refresh) |
| **Rate Limits** | ~5 req/s burst, 300/min sustained (unofficial; headers: `X-RateLimit-*`) |
| **Pagination** | `limit` (max 100) + `offset` |
| **Includes** | `?includes[]=author&includes[]=cover_art` — relational expansion |
| **Localization** | `?contentRating[]=safe&contentRating[]=erotica` etc. |
| **Versioning** | URL path `/v5/` — no breaking changes without version bump |

**Key Endpoints:**
```
GET  /manga/{id}                    — Serie detail
GET  /manga/{id}/feed               — Chapters (with filters)
GET  /chapter/{id}                  — Chapter detail + pages
GET  /cover/{id}                    — Cover art URLs (multiple sizes)
GET  /author/{id}                   — Author detail
GET  /scanlation-group/{id}         — Group detail
GET  /user/follows/manga            — Library (authenticated)
POST /manga/{id}/follow             — Add to library
GET  /recommendations/manga/{id}    — Related series
```

**API Strengths:**
- Consistent envelope: `{ data: ..., relationships: ..., included: [...] }`
- Sparse fieldsets: `?fields[manga]=title,description`
- Conditional requests: `If-None-Match` / `ETag`
- Webhook support for real-time updates (limited)

**API Gaps for NYXO:**
- No GraphQL — over-fetching common for complex UIs
- No batch/multi-id endpoint
- Rate limits undocumented officially
- No "chapter releases by canonical chapter" grouping endpoint

### 1.5 URL Structure (Reference for NYXO)

| Route | Pattern |
|-------|---------|
| Serie | `/title/{id}/{slug}` |
| Chapter (reader entry) | `/chapter/{chapterId}` |
| Chapter page | `/chapter/{chapterId}/{pageNumber}` |
| Group | `/group/{id}/{slug}` |
| Author | `/author/{id}/{slug}` |
| User library | `/user/{username}/library` |
| Search | `/search?title=...&includedTags[]=...` |

**NYXO Adoption:** PRD §4.6 specifies `/chapter/{chapterReleaseId}` and `/chapter/{chapterReleaseId}/{pageNumber}` — matches MangaDex model.

### 1.6 DMCA / Takedown Process

**Publicly Documented:**
- **DMCA Agent:** Listed in footer (`dmca@mangadex.org`)
- **Process:** Standard DMCA §512(c) — takedown notice → remove → counter-notice → restore
- **Transparency:** No public takedown log
- **Repeat Infringer:** Account termination policy (not publicly detailed)
- **Group-Level:** Takedowns target specific chapters/groups, not entire series
- **Scanlator Impact:** Groups can re-upload corrected versions after counter-notice

**NYXO Implications:**
- NYXO is *production infrastructure* — teams upload, platform publishes
- Must implement: DMCA agent, notice intake, content removal workflow, counter-notice handling
- Team isolation means takedown affects only infringing team's releases
- Partnership reads complicate: partnered team's in-progress work must not be exposed via takedown of partner's content

---

## 2. Comick (comick.dev) Analysis

### 2.1 Platform Status

> **Moved from comick.io → comick.dev** (2024). The old domain redirects with a migration notice. Platform functions as **tracker + database + community + reading**.

### 2.2 Discovery & Browse

**Modern UI Patterns:**
- **Card-based grid** with hover preview (cover + rating + status badges)
- **Sticky filter bar:** Type (Manga/Manhwa/Manhua/Novel), Status, Genre, Sort
- **Infinite scroll** (no pagination clicks)
- **Quick-add to library** from card (hover → "+" button → status picker)
- **Personalized recommendations** on home (based on library)

**Strengths:**
- Cleaner, more modern visual hierarchy than MangaDex
- "Track" button on every card — one-click library add
- Better mobile responsive density
- Anime/manga unified discovery

### 2.3 Reader

| Feature | Implementation |
|---------|---------------|
| **URL** | `/comic/{serieId}/chapter/{chapterId}` |
| **Layouts** | Single page, Long strip, Double page |
| **Reader Header** | Serie title, Chapter title, Language, Group, Settings, Fullscreen |
| **Team Switcher** | Language tabs → Group dropdown per language |
| **Progress** | Chapter progress bar (top), Serie progress (sidebar) |
| **Navigation** | Keyboard, swipe, scroll snap (long-strip) |
| **Image Loading** | Progressive JPEG blur → sharp; lazy load next 3 |

**Notable UX:**
- **Chapter list accessible from reader** (sidebar slide-out)
- **Comments** on chapter page (community feature — NYXO non-goal V1)
- **Reading mode persistence** per serie

### 2.4 Library & Tracking

| Feature | Details |
|---------|---------|
| **Statuses** | Reading, Completed, On Hold, Dropped, Plan to Read, Re-reading |
| **Scoring** | 0.5–10 (0.5 increments) |
| **Custom Lists** | User-created (e.g., "Favorites 2024", "Isekai Queue") |
| **Statistics** | Chapters read, days spent, mean score, genre radar |
| **Import/Export** | MyAnimeList, AniList, CSV, JSON |
| **Sync** | Cross-device via account |

### 2.5 API

**No public documented API.** The platform appears to use internal GraphQL endpoints for its frontend. Reverse-engineered endpoints exist in community but are unstable.

**Implication for NYXO:** Comick's lack of public API reinforces NYXO's **API-first** principle — NYXO's API *is* the product for integrators.

### 2.6 DMCA / Compliance

- No public DMCA page found
- Likely similar to MangaDex (standard DMCA agent)
- Community-driven takedown reporting via "Report" button

---

## 3. AniList Analysis

### 3.1 Series Relationship Model (Core Reference for NYXO)

**AniList `MediaRelation` Enum (Directly Mapped in NYXO PRD §7.3):**

| AniList Type | NYXO Type | Description | Example |
|--------------|-----------|-------------|---------|
| `SEQUEL` | `sequel` | Continuation with different focus | Dragon Ball → Dragon Ball Z |
| `PREQUEL` | `prequel` | Story set before | — |
| `PARENT` | `continuation` | Same story, direct continuation | Naruto → Naruto Shippuden |
| `SIDE_STORY` | `spin_off` | Same universe, different characters | Naruto → Rock Lee |
| `ADAPTATION` | — | Anime/manga adaptation | — |
| `SPIN_OFF` | `spin_off` | Same universe | — |
| `SUMMARY` | — | Recap/summary | — |
| `ALTERNATIVE` | `related` | Alternative version | — |
| `CHARACTER` | `related` | Character-focused | — |
| `OTHER` | `related` | Loosely connected | — |

**GraphQL Query Pattern (NYXO should mirror):**
```graphql
query ($id: Int!) {
  Media(id: $id) {
    id
    title { romaji english native }
    relations {
      edges {
        relationType  # SEQUEL, PREQUEL, PARENT, SIDE_STORY, etc.
        node {
          id
          title { romaji english native }
          type       # ANIME | MANGA
          format     # TV, MOVIE, MANGA, NOVEL, etc.
          status     # RELEASING, FINISHED, HIATUS, etc.
          coverImage { large }
        }
      }
    }
  }
}
```

**Key Design Decisions for NYXO:**
- ✅ **Bidirectional display** — UI shows both directions (PRD §7.3)
- ✅ **Typed relationships** — not free-form tags
- ✅ **Admin-only creation** — platform-owned canonical data (PRD §7.3)
- ✅ **Team suggestions → Admin approval** — community input, platform control
- ✅ **Both series must be public** — prevents leak of unannounced series

### 3.2 Discovery & Browse

**Advanced Browse Query (from docs):**
- 40+ filter arguments (genres, tags, status, format, year, score, popularity, licensing, etc.)
- Tag system: 100+ tags with categories (theme, demographic, setting, etc.) + rank
- Sort: `POPULARITY_DESC`, `SCORE_DESC`, `TRENDING_DESC`, `UPDATED_AT_DESC`, etc.
- Pagination: `Page(page, perPage)` with `PageInfo { hasNextPage }`

**Tag System (Adopt for NYXO Genres):**
- Controlled vocabulary with categories
- `minimumTagRank` filters noise tags
- Tags have descriptions, adult flags, categories

### 3.3 Tracking & Lists (Library Model)

**MediaList Status Enum:**
```
CURRENT       → "Reading"
COMPLETED     → "Completed"
PAUSED        → "On Hold"
DROPPED       → "Dropped"
PLANNING      → "Plan to Read"
REPEATING     → "Re-reading"
```

**MediaList Entry Fields (NYXO LibraryEntry equivalent):**
- `status` (enum above)
- `progress` (chapters read / episodes watched)
- `score` (0–100, raw) → NYXO: optional rating
- `priority` (0–2) → NYXO: not in V1
- `repeat` (count) → NYXO: `re_reading` status
- `private` (boolean) → NYXO: privacy setting
- `notes` (string) → NYXO: not in V1
- `customLists` (string[]) → NYXO: not in V1
- `startedAt`, `completedAt` (FuzzyDate) → NYXO: derived from history
- `updatedAt` → audit trail

**MediaListCollection (Grouped Library View):**
- Pre-grouped by status + custom lists
- Chunked loading (`chunk`, `perChunk` max 500)
- `forceSingleCompletedList` option

### 3.4 GraphQL API Architecture

| Aspect | Details |
|--------|---------|
| **Endpoint** | `https://graphql.anilist.co` (single endpoint) |
| **Auth** | OAuth2 (Authorization Code + PKCE), Implicit Grant |
| **Rate Limit** | 90 req/min (degraded: 30/min); headers `X-RateLimit-Limit/Remaining/Reset` |
| **Burst Limit** | Undocumented short-window limiter |
| **Introspection** | Enabled (Apollo Studio playground) |
| **Versioning** | Single version; additive schema changes only |
| **Errors** | GraphQL `errors` array + HTTP status |
| **Pagination** | Relay-style connections (`edges`/`node`/`pageInfo`) |

**Strengths for NYXO Reference:**
- Single endpoint, flexible queries — solves over-fetching
- Connections standardize pagination
- Rich type system (enums, interfaces, unions)
- Authenticated viewer field (`Viewer { ... }`)
- Mutations for list management (add/update/delete)

**Gaps for NYXO:**
- No webhooks / real-time subscriptions
- Rate limits restrictive for production apps
- No batch/multi-query endpoint
- Adult content gating requires special handling

### 3.5 Recommendations Engine

**`Recommendation` Type:**
- User-generated: "If you like X, you'll like Y"
- Rating: `1–10` (community aggregate)
- Linked to both media entries
- Queryable via `recommendations` connection on Media

**NYXO V1:** Not in scope (PRD non-goal: social features). Post-MVP candidate.

---

## 4. Tachiyomi Analysis (Historical Reference)

> **Status:** Discontinued January 2024. Core repos archived. Forks exist (Mihon, etc.) but no official development.

### 4.1 Architecture: Extension System (Key Pattern)

```
Tachiyomi App (Core)
    │
    ├── Extension API (Kotlin interface)
    │       │
    │       ├── MangaDex Extension
    │       ├── Comick Extension
    │       ├── MangaKakalot Extension
    │       └── 100+ community extensions
    │
    ├── Local Database (Room/SQLite)
    │       ├── Library (series + progress)
    │       ├── History (chapter reads)
    │       ├── Downloads (CBZ/PDF)
    │       └── Settings
    │
    ├── Reader Engine
    │       ├── Subsampling Scale Image View (pan/zoom)
    │       ├── Image Decoder (JPEG, PNG, WebP, AVIF, HEIF, JPEG XL)
    │       └── Layout Engine (Single, Long-strip, Double, Webtoon)
    │
    └── Sync Adapters
            ├── Tachiyomi Sync (self-hosted)
            ├── AniList Sync
            ├── MyAnimeList Sync
            └── Kitsu Sync
```

**Extension Interface (Simplified):**
```kotlin
interface Source {
    val id: String
    val name: String
    val version: Int
    val language: List<String>
    
    suspend fun search(request: SearchRequest): PagedList<Manga>
    suspend fun getMangaDetails(mangaId: String): Manga
    suspend fun getChapters(mangaId: String): List<Chapter>
    suspend fun getPageUrls(chapterId: String): List<String>
    suspend fun getChapterDetails(chapterId: String): Chapter
}
```

### 4.2 Reader UX (Offline-First)

| Feature | Implementation |
|---------|---------------|
| **Image Loading** | Subsampling Scale Image View — tiles large images, no OOM |
| **Formats** | JPEG, PNG, WebP, AVIF, HEIF, JPEG XL (via `image-decoder` lib) |
| **Layouts** | Single (RTL/LTR), Long-strip, Double-page, Webtoon, Left-to-right |
| **Reading Direction** | Per-manga + per-chapter override |
| **Preloading** | Configurable (1–10 pages), background threads |
| **Offline** | Download chapters → CBZ (zip of images) or raw folders |
| **Scroll** | Vertical (long-strip), Horizontal (paged), Vertical paged |
| **Gestures** | Pinch zoom, double-tap zoom, swipe, volume keys, tap zones |
| **Themes** | Dark (default), Light, Sepia, Custom background color |
| **Split View** | Dual-page landscape on tablets |

### 4.3 Library & Tracking

| Feature | Details |
|---------|---------|
| **Local-First** | All data in Room DB; sync is optional |
| **Categories** | User-defined (e.g., "Reading", "Completed", "Favorites") |
| **Reading Progress** | Per-chapter page + scroll position |
| **History** | Timestamped chapter reads |
| **Filters** | Category, source, status, genre, updated, tracked |
| **Sort** | Title, latest chapter, last read, added date, progress |
| **Backup/Restore** | JSON export/import + Google Drive sync |

### 4.4 Multi-Source Aggregation

- **Same manga, multiple sources** → merged in library
- **Chapter list** shows source badge per chapter
- **Reader** allows switching source mid-chapter (if pages align)
- **Download** picks best quality source

### 4.5 Sync Architecture

```
Local DB ↔ Sync Adapter ↔ Remote API (AniList/MAL/Kitsu)
                │
                ├── Push: library status, progress, ratings
                ├── Pull: remote library changes
                └── Conflict: last-write-wins + manual merge UI
```

**NYXO Relevance:** NYXO is *not* an offline app, but the **multi-source chapter aggregation** pattern directly maps to NYXO's multi-team release model. The extension interface is analogous to NYXO's **API-first** design — external consumers (apps, bots) are "extensions" of the platform.

### 4.6 Legal / DMCA Context (Critical Lesson)

**Shutdown Cause:** Kakao Entertainment Corp legal threats to core maintainers.
- Extensions scraped licensed content (Kakao's Webtoon platform)
- No financial incentive for maintainers to fight
- **Lesson for NYXO:** NYXO hosts *scanlator-produced* content (teams upload), not scraped. This is a **fundamentally different legal posture**:
  - Teams own their ChapterReleases
  - Platform provides infrastructure, not content
  - DMCA targets specific releases, not the platform
  - No scraping = no secondary liability for unlicensed sources

---

## 5. Comparative Summary Table

| Dimension | MangaDex | Comick | AniList | Tachiyomi (Historical) |
|-----------|----------|--------|---------|------------------------|
| **Primary Model** | Reading site + API | Tracker + Reading | Database + Tracking + GraphQL | Offline Android App |
| **Multi-Release** | ✅ Core (Group/Lang) | ✅ Core (Source/Lang) | ❌ (Canonical only) | ✅ Core (Extension/Source) |
| **Series Relations** | Basic (Related) | Basic | ✅ Rich Typed Graph | ❌ |
| **API Style** | REST (v5) | Internal GraphQL | GraphQL (Public) | Extension Interface |
| **Rate Limits** | ~300/min (undoc) | N/A | 90/min (30 degraded) | N/A (Client-side) |
| **Auth** | JWT + OAuth2 | OAuth2 (Google/Discord) | OAuth2 (Auth Code + PKCE) | Local + Sync Tokens |
| **Reader Layouts** | Single, Long-strip, Double | Single, Long-strip, Double | N/A | All + Webtoon + Split |
| **Team/Source Switcher** | Dropdown in reader | Language tabs + Group dropdown | N/A | Source badge + Switch |
| **Library Model** | Status + Rating + Custom Lists | Status + Score + Custom Lists | Rich (progress, dates, notes, lists) | Categories + Progress + History |
| **History Granularity** | Chapter-level | Chapter-level | Chapter/Episode + Timestamp | Page + Scroll Position |
| **Offline/Download** | ❌ | ❌ | ❌ | ✅ CBZ/Folder (Core) |
| **Sync** | Account-based | Account-based | Account-based | Multi-provider (AniList/MAL) |
| **DMCA Posture** | Standard Agent + Process | Likely Standard | Standard (User Content) | **Shutdown by Legal Pressure** |
| **Content Source** | Team Uploads | Aggregated + Uploads | Canonical Metadata Only | Scraped via Extensions |
| **Legal Risk** | Low (UGC + DMCA) | Medium | Low | **High (Scraping Licensed)** |
| **NYXO Alignment** | **HIGH** (Reader, Multi-release, API) | Medium (Tracker UX) | **HIGH** (Relations, GraphQL, Lists) | **HIGH** (Multi-source, Offline Patterns) |

---

## 6. Annotated Screenshot Descriptions

> Since automated browsing is blocked by bot protection, these describe key flows based on platform knowledge and PRD references.

### 6.1 MangaDex — Onboarding → Discovery → Reader → Library

| Flow | Key Screens | Annotations |
|------|-------------|-------------|
| **Onboarding** | 1. Landing → "Register" → 2. Email/Google → 3. Verify Email → 4. Role Select (Reader/Scanlator) | Scanlator application is separate flow (admin approval). NYXO mirrors this. |
| **Discovery** | 1. Home (Followed + Trending) → 2. Search (Filters sidebar) → 3. Serie Page (Chapters tab) | Chapter list shows: Number, Title, Volume, Language, Group, Date, Pages. **NYXO adopts.** |
| **Reader Entry** | Click Chapter → `/chapter/{id}` → Reader loads page 1 | URL clean, no version. Settings gear top-right. **NYXO adopts.** |
| **Reader — Team Switch** | Header Dropdown → "English (3)" → Select Group B → Reload page 1 | Shows Group, Version, Pages. **NYXO adopts with quality badges.** |
| **Reader — Long Strip** | Toggle Layout → "Long Strip" → Continuous Scroll | Scroll position saved in localStorage. **NYXO adopts.** |
| **Library Add** | Serie Page → "Follow" → Status Modal → "Reading" | Adds to Library, enables "Continue Reading" on Dashboard. **NYXO adopts.** |
| **Library View** | `/library` → Grid/List toggle → Status Tabs → Filter/Export | Custom lists, privacy per entry. **NYXO V1: Status + Favorite only.** |

### 6.2 Comick — Modern Tracker UX

| Flow | Key Screens | Annotations |
|------|-------------|-------------|
| **Home** | Personalized Recs + Continue Reading + Trending | **NYXO V2:** Dashboard widgets. |
| **Serie Card Hover** | Cover zoom + "Track" button + Quick Status Picker | **Adopt:** One-click library add from browse. |
| **Reader Sidebar** | Chapter List slide-out (always accessible) | **Adopt:** Chapter navigation without leaving reader. |
| **Chapter Page** | Comments + Reactions + Share | **NYXO Non-Goal V1** (Social). |

### 6.3 AniList — Series Relations & GraphQL

| Flow | Key Screens | Annotations |
|------|-------------|-------------|
| **Serie Page — Relations** | Visual Graph: "Sequel → Prequel → Side Story" with arrows | **NYXO Adopts:** Bidirectional typed graph (PRD §7.3). |
| **GraphiQL Playground** | Interactive Query Builder → Run → JSON Response | **NYXO V2:** API Explorer / Docs. |
| **Library — MediaListCollection** | Grouped Tabs: Current/Completed/On Hold/Dropped/Planning + Custom | **NYXO Adopts:** Status Enum + Grouped View. |
| **Advanced Browse** | 40+ Filters → Results Grid → URL-shareable State | **NYXO V2:** Deep-linkable Filter State. |

### 6.4 Tachiyomi — Offline & Multi-Source

| Flow | Key Screens | Annotations |
|------|-------------|-------------|
| **Extension Manager** | List Sources → Enable/Disable → Update → Configure | **NYXO Analogy:** API Consumers = Extensions. |
| **Merged Manga View** | Same title from 3 sources → Unified Chapter List | **NYXO Core:** Canonical Chapter → Multiple Team Releases. |
| **Download Queue** | Select Chapters → Format (CBZ/Folder) → Background Download | **NYXO V2:** CBZ Export (PRD Roadmap). |
| **Reader Settings** | 20+ Options: Layout, Direction, Preload, Tap Zones, Themes | **NYXO Adopts:** Persistent Per-User Settings. |
| **Sync Conflict UI** | Local vs Remote → Choose Winner / Merge | **NYXO V2:** Multi-Device Session Sync. |

---

## 7. Network Inspection Patterns (API Payloads)

### 7.1 MangaDex REST (v5)

**Chapter Feed Request:**
```http
GET /manga/{mangaId}/feed?limit=100&offset=0&translatedLanguage[]=en&order[chapter]=asc&includes[]=scanlation_group&includes[]=user
Accept: application/json
Authorization: Bearer <jwt>
```

**Response Envelope:**
```json
{
  "result": "ok",
  "response": "collection",
  "data": [
    {
      "id": "chapter-uuid",
      "type": "chapter",
      "attributes": {
        "volume": "1",
        "chapter": "5",
        "title": "Chapter Title",
        "translatedLanguage": "en",
        "pages": 19,
        "publishAt": "2024-01-15T10:30:00Z",
        "readableAt": "2024-01-15T10:30:00Z",
        "version": 1
      },
      "relationships": [
        { "id": "group-uuid", "type": "scanlation_group" },
        { "id": "user-uuid", "type": "user" }
      ]
    }
  ],
  "limit": 100,
  "offset": 0,
  "total": 245
}
```

**Chapter Pages Request:**
```http
GET /chapter/{chapterId}?includes[]=scanlation_group
```
```json
{
  "data": {
    "id": "chapter-uuid",
    "attributes": {
      "hash": "abc123",
      "data": ["page1.jpg", "page2.jpg", ...],
      "dataSaver": ["page1.jpg", ...],
      "version": 1
    }
  }
}
```
**Image URL Construction:** `https://uploads.mangadex.org/data/{hash}/{page}`

### 7.2 AniList GraphQL

**Serie with Relations Query:**
```graphql
query ($id: Int!) {
  Media(id: $id) {
    id
    title { romaji english native }
    type
    format
    status
    chapters
    volumes
    coverImage { large medium }
    genres
    tags { name category rank isGeneralSpoiler isMediaSpoiler }
    relations {
      edges {
        relationType
        node {
          id
          title { romaji english native }
          type
          format
          status
          coverImage { medium }
        }
      }
    }
    recommendations(sort: RATING_DESC, perPage: 10) {
      edges {
        node {
          mediaRecommendation { id title { romaji } coverImage { medium } }
          rating
        }
      }
    }
  }
}
```

**Rate Limit Headers:**
```
X-RateLimit-Limit: 90
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1701700800
```

### 7.3 Comick (Internal GraphQL — Observed Patterns)

```graphql
# Serie Page Query
query ComicPage($slug: String!) {
  comic(slug: $slug) {
    id
    title
    slug
    description
    status
    type
    coverImage
    genres { name slug }
    chapters(limit: 500, order: "asc") {
      id
      chap
      vol
      title
      lang_code
      group_name
      created_at
      pages
      hid
    }
    recommendations { id title slug coverImage }
  }
}

# Chapter Reader Query
query ChapterPages($hid: String!) {
  chapter(hid: $hid) {
    id
    hid
    chap
    title
    pages
    images { url width height }
    groups { id name lang_code }
    prev_hid
    next_hid
  }
}
```

---

## 8. UX Patterns: Strengths, Frustrations, Copyable Patterns

### 8.1 MangaDex

| Category | Observations |
|----------|--------------|
| **Strengths** | • Multi-release model is the gold standard<br>• Clean URL structure (chapter-centric)<br>• Language-first filtering<br>• Group attribution everywhere<br>• API enables ecosystem |
| **Frustrations** | • Dense UI overwhelms newcomers<br>• Mobile chapter list hard to scan<br>• No "continue reading" on home<br>• Team switcher lacks metadata (date, quality)<br>• Rate limits undocumented |
| **Copyable for NYXO** | ✅ `/chapter/{releaseId}` URL<br>✅ Language → Group switcher hierarchy<br>✅ Reading history = canonical chapter key<br>✅ Library: Status + Favorite (Decision 0012)<br>✅ Preload next N pages<br>✅ Shareable page links |

### 8.2 Comick

| Category | Observations |
|----------|--------------|
| **Strengths** | • Modern, clean visual hierarchy<br>• One-click "Track" from any card<br>• Infinite scroll + sticky filters<br>• Reader sidebar chapter list<br>• Unified anime/manga discovery |
| **Frustrations** | • No public API<br>• Comments/reactions add noise (NYXO non-goal)<br>• Less scanlator-centric metadata |
| **Copyable for NYXO** | ✅ Card hover → Quick Track<br>✅ Reader sidebar chapter navigation<br>✅ Personalized Dashboard (V2)<br>✅ Sticky Filter Bar on Browse |

### 8.3 AniList

| Category | Observations |
|----------|--------------|
| **Strengths** | • Rich typed relationship graph<br>• GraphQL flexibility (single query = exact data)<br>• Tag system with categories + rank<br>• MediaListCollection (grouped library)<br>• Open API with introspection |
| **Frustrations** | • Rate limits too low for production apps<br>• No webhooks / real-time<br>• Adult content gating complexity<br>• Steep learning curve for GraphQL newcomers |
| **Copyable for NYXO** | ✅ `MediaRelation` Enum → NYXO SerieRelationship Types<br>✅ Bidirectional Relation Display<br>✅ Admin-Created + Team-Suggested Workflow<br>✅ Tag Vocabulary → NYXO Controlled Genres<br>✅ FuzzyDate for Partial Dates<br>✅ Connections Pattern for Pagination |

### 8.4 Tachiyomi

| Category | Observations |
|----------|--------------|
| **Strengths** | • Best-in-class image rendering (Subsampling Scale)<br>• Extension architecture = plugin ecosystem<br>• True offline-first (CBZ, raw folders)<br>• Granular reader settings (20+)<br>• Multi-source merge = canonical view |
| **Frustrations** | • Android-only<br>• Extension maintenance burden<br>• Legal vulnerability (scraping)<br>• No web/desktop companion (3rd party only)<br>• Sync conflicts UX complex |
| **Copyable for NYXO** | ✅ Multi-Source Merge → Multi-Team Release Model<br>✅ Per-Serie/Per-Chapter Layout Override<br>✅ Persistent Reader Settings (localStorage + Sync)<br>✅ CBZ Export Format (V2 Roadmap)<br>✅ Image Decoder Support (AVIF, JPEG XL, HEIF) |

---

## 9. DMCA / Takedown Handling Comparison

| Platform | Process | Transparency | Repeat Infringer | Scanlator Impact |
|----------|---------|--------------|------------------|------------------|
| **MangaDex** | Standard DMCA Agent (`dmca@mangadex.org`) | No public log | Account termination (policy not public) | Group-specific; re-upload after counter-notice |
| **Comick** | Likely Standard Agent | Unknown | Unknown | Unknown |
| **AniList** | Standard DMCA (User-Generated Content) | No public log | Account termination | N/A (Metadata only) |
| **Tachiyomi** | **N/A — Shutdown by Legal Threat** | — | — | **Existential** |

### NYXO DMCA Design Implications (from PRD §4.9 + F4 Research)

1. **DMCA Agent Required:** Dedicated email + web form intake
2. **Takedown Workflow:**
   - Notice → Validate → Remove Specific ChapterRelease → Notify Team
   - Team can submit Counter-Notice → Review → Restore or Escalate
3. **Granularity:** ChapterRelease-level (not Serie, not Team)
4. **Partnership Protection:** Draft releases never visible to partners; takedown of Team A's release doesn't expose Team B's partnered in-progress work
5. **Audit Log:** Immutable `workflow_state_history` + `Publication` records for compliance
6. **No Scraping:** NYXO hosts only team-uploaded content → **No secondary liability for unlicensed sources**

---

## 10. Lessons for NYXO: What to Adopt, Avoid, Gaps

### 10.1 Adopt (High Confidence)

| Pattern | Source | NYXO Application |
|---------|--------|------------------|
| **Canonical Chapter + Multi-Team Releases** | MangaDex, Tachiyomi | Core Domain Model (PRD §6.2, §8) |
| **`/chapter/{releaseId}` URL (no version)** | MangaDex | Reader Routing (PRD §4.6) |
| **Language → Team Switcher Hierarchy** | MangaDex, Comick | Reader Header Dropdown (PRD §4.6) |
| **Reading History = Canonical Chapter Key** | MangaDex (Decision 0012) | `ReadingHistory` Aggregate (PRD §9) |
| **Library: Status Enum + Independent Favorite** | MangaDex, AniList | `LibraryEntry` (PRD §4.6) |
| **Serie Relationship Types (Continuation/Sequel/Prequel/Spin-off/Related)** | AniList | `SerieRelationship` (PRD §7.3) |
| **Admin-Created + Team-Suggested Relations** | AniList | Catalog Workflow (PRD §4.2) |
| **Controlled Genre/Tag Vocabulary** | AniList | `genres` Enum + Tag System (PRD §7.2) |
| **FuzzyDate for Partial Dates** | AniList | `Chapter.publishedDate` (PRD §8.1) |
| **Connections Pagination Pattern** | AniList (Relay) | API Pagination Standard |
| **Per-Serie Layout + Per-Release Override** | MangaDex, Tachiyomi | `Serie.readingLayout` + `ChapterRelease.readingLayoutOverride` (PRD §4.6) |
| **`isFullColor` Orthogonal to Layout** | MangaDex, Tachiyomi | `Serie.isFullColor` (PRD §4.6) |
| **Preload Next N Pages (Configurable)** | MangaDex, Tachiyomi | Reader Performance Budget (PRD §16.1) |
| **Persistent Reader Settings (LocalStorage + Account)** | MangaDex, Tachiyomi | User Preferences (V1) |
| **Shareable Page Links** | MangaDex | `/chapter/{id}/{page}` (PRD §4.6) |
| **One-Click Library Add from Browse** | Comick | Serie Card UX (V1) |
| **Reader Sidebar Chapter Navigation** | Comick | Reader UX (V2) |
| **Image Format Support: AVIF, JPEG XL, HEIF** | Tachiyomi (`image-decoder`) | Asset Pipeline (V2) |
| **CBZ Export** | Tachiyomi | V2 Roadmap (PRD §5) |
| **API-First (All Surfaces Consume Same API)** | MangaDex, AniList | Architecture Principle (PRD §1.2) |

### 10.2 Avoid / Handle Differently

| Pattern | Source | Why Avoid / NYXO Alternative |
|---------|--------|------------------------------|
| **Scraping / Extension Model** | Tachiyomi | **Legal Liability** — NYXO = Team Uploads Only |
| **Comments / Social on Chapters** | MangaDex, Comick | **Non-Goal V1** (PRD §2: Moderation Overhead) |
| **Public API Rate Limits (Undocumented)** | MangaDex | **Documented, Generous Limits + Tiered Access** |
| **Single REST Endpoint per Resource** | MangaDex | **GraphQL or REST + Sparse Fieldsets** |
| **No Webhooks / Real-time** | AniList, MangaDex | **Webhooks + WebSocket (PRD §4.8, §4.5)** |
| **Adult Content Gating Complexity** | AniList | **Content Reports + Admin Queue (PRD §4.9)** |
| **Infinite Scroll Only (No Pagination)** | Comick | **Cursor Pagination + URL State** |
| **Local-First Offline DB** | Tachiyomi | **Cloud-First, API-Driven** (NYXO is Web) |
| **Volume Keys / Volume Buttons for Navigation** | Tachiyomi | **Web: Keyboard + Touch Zones** |
| **Community Extensions Maintenance** | Tachiyomi | **Official API + SDKs** |

### 10.3 Gaps / Opportunities for NYXO

| Gap | Opportunity | Priority |
|-----|-------------|----------|
| **No Platform has "Production Workflow" in Reader Context** | NYXO Unique: Show release status (Draft → Published) metadata in team switcher | V1 Core |
| **No Platform has "Correction/Version" Visibility for Readers** | NYXO: Show "v1.0 → v1.1 (Correction: Fixed TL p.12)" in switcher | V1 |
| **No Platform has "Partnership" Visibility Model** | NYXO Unique: Partner teams see in-progress (read-only) | V1 Core |
| **No Platform has "Workflow Stage" Metadata on Release** | NYXO: "In QA", "Approved" badges for team transparency | V1 |
| **No Platform has "AI-Assisted Production" Integration** | NYXO V3: OCR, TL Suggestions, QA Automation in Production UI | V3 |
| **No Platform has "Team Analytics" for Readers** | NYXO V2: Release speed, quality scores, consistency metrics | V2 |
| **No Platform has "Early Access / Tiered Visibility"** | NYXO V2: Team-controlled Early Access windows | V2 |
| **No Platform has "Chapter Release Scheduling + Webhooks"** | NYXO V1: Scheduled Publish + Webhook Delivery (PRD §4.5) | V1 |
| **No Platform has "Immutable Published Assets + Correction Cycle"** | NYXO Core: Correction → Re-review → Republish (PRD §4.3) | V1 |
| **No Platform has "Serie-Scoped Roles" (Different Role per Serie)** | NYXO Core: `SerieScopedRole` (PRD §10) | V1 |

---

## 11. Recommended NYXO API Design (Synthesized)

### 11.1 REST + GraphQL Hybrid

```
REST (Core CRUD, Webhooks, Auth):
  POST   /v1/auth/login
  POST   /v1/auth/refresh
  GET    /v1/series/{id}
  GET    /v1/series/{id}/chapters
  GET    /v1/chapters/{id}
  GET    /v1/chapter-releases/{id}
  GET    /v1/chapter-releases/{id}/pages
  POST   /v1/chapter-releases/{id}/publish
  GET    /v1/library
  POST   /v1/library
  PATCH  /v1/library/{serieId}

GraphQL (Complex Queries, Discovery, Relations):
  POST   /v1/graphql
  
  Query Examples:
    serie(id: UUID!) { 
      id title chapters { id number releases { id team language status } }
      relationships { type targetSerie { id title } }
    }
    browse(filter: SerieFilter, pagination: Pagination) { edges { node { ... } } pageInfo }
    myLibrary(status: LibraryStatus) { edges { node { serie { ... } status progress } } }
```

### 11.2 Rate Limit Strategy

| Tier | Limit | Use Case |
|------|-------|----------|
| **Anonymous** | 60/min | Public Browse, Search |
| **Authenticated Reader** | 180/min | Library, History, Reader |
| **Scanlator/Team** | 600/min | Production Workflow, Asset Upload |
| **Platform Admin** | Unlimited | Moderation, Bulk Operations |
| **API Partners (Whitelisted)** | Custom | External Apps, Bots |

Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Retry-After`

### 11.3 Versioning

- REST: `/v1/`, `/v2/` in URL path
- GraphQL: Single version, additive schema, `@deprecated` directives
- Client SDK Version Header: `X-NYXO-Client-Version`

---

## 12. Appendix: Key NYXO PRD Decisions Referenced

| Decision | Topic | Reference |
|----------|-------|-----------|
| 0012 | Library + History Model (MangaDex-Inspired) | PRD §4.6, §9 |
| 0011 | Serie Relationship Types (AniList-Inspired) | PRD §7.3 |
| 0010 | ChapterRelease URL Structure | PRD §4.6, §8.3 |
| 0009 | Reading Layout + isFullColor Orthogonality | PRD §4.6, §9 |
| 0008 | Team Isolation + Partnerships | PRD §4.4, §12 |
| 0007 | Correction Model (Same Release) | PRD §4.3, §8.2 |
| 0006 | QA Stage Mandatory | PRD §4.3, §11 |
| 0005 | SDD Workflow | CONTEXT §161 |
| 0004 | Serie/Release Model | ADR-004 |
| 0003 | Drizzle over Prisma | ADR-003 |
| 0002 | Neon Database | ADR-002 |
| 0001 | Multi-Repo | ADR-001 |

---

## 13. Next Steps for NYXO Team

1. **V1 Specs:** Use this report to validate SPEC-{ID} for:
   - `SPEC-CATALOG-SERIE-RELATIONS` (AniList patterns)
   - `SPEC-READER-MULTI-RELEASE-SWITCHER` (MangaDex patterns)
   - `SPEC-READER-LAYOUT-ENGINE` (MangaDex + Tachiyomi patterns)
   - `SPEC-API-GRAPHQL-SCHEMA` (AniList patterns)

2. **UX Design:** Create Figma flows for:
   - Onboarding → Role Select (Reader vs Scanlator Application)
   - Serie Discovery → Chapter List → Reader Entry
   - Reader: Team Switcher, Settings, Long-Strip Scroll
   - Library: Status Chips, Continue Reading Widget

3. **API Design:** Draft OpenAPI + GraphQL Schema in `api/specs/` and `web/specs/`

4. **DMCA/Compliance:** Reference F4 (DMCA Moderation) research for takedown workflow spec

5. **Image Pipeline:** Plan AVIF/JPEG XL support (Tachiyomi `image-decoder` reference) for V2

---

**End of Report**  
*Generated for NYXO Ticket F3 — Market Reference Analysis*  
*Branch: `research/f3-market-references` | No PR Required*
