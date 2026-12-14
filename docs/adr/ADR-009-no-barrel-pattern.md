# ADR-009: Import directly from the owning module

**Status:** Accepted

## Decision

Import symbols from the file that defines them. Do not add `index.ts` files that re-export a directory, or use intermediary re-exports in place of direct imports.

Across workspace boundaries, publish explicit package subpaths that resolve to the owning module, such as `@nyxo/types/http/identity`. Drizzle Kit reads table definition files directly. The runtime connection can combine those modules into the schema value required by Drizzle, while repositories import tables from their definition files.

Existing routes, database schemas, and the contents of the HTTP contracts are unaffected by this change.
