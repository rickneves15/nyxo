# S2 — Seeded pilot catalog

Related issues: [S2 #23](https://github.com/rickneves15/nyxo/issues/23), [schema and contracts #38](https://github.com/rickneves15/nyxo/issues/38), [persistence #39](https://github.com/rickneves15/nyxo/issues/39), and [seed #40](https://github.com/rickneves15/nyxo/issues/40).

The operator selects a canonical Chapter from the seeded catalog before creating a ChapterRelease. Catalog administration and public discovery remain outside the pilot.

- The API owns the existing `series` and `chapters` tables. A Chapter is unique by Serie, number, and language.
- The development seed creates `Shiranui` and 50 fictional English chapter records (numbers 1–50) for local workflow checks. Rerunning the seed fills missing chapter slots while preserving existing catalog records, including their IDs and metadata. This fixture does not supply release artwork or qualify as public-domain production evidence.
- `GET /v1/catalog/chapters` requires a session and returns chapters of catalogued Series marked public, ordered by series title and chapter sort order. Each result exposes the Chapter ID, title, number, language and page count, plus the Serie ID and title. Storage, ownership, and other persistence fields stay inside the API.
- The shared Zod contract lives at `@nyxo/types/http/catalog`; the API generates the OpenAPI response schema from it.
