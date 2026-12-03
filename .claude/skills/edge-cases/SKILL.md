---
name: edge-cases
description: Use when implementing or reviewing any feature, bugfix, endpoint, usecase, schema, hook, or component in this repo — before writing implementation code and again before reporting done. Enumerates boundary and failure cases for the change and makes sure each one is covered by the SPEC and a test, or explicitly raised with the user.
---

# Edge cases

A change is not done until its edge cases are listed and each one has a decision.

## Process

1. **Before coding**, walk the checklist below against the change. Write down every case
   that applies — concrete inputs, not categories ("`limit=0`", not "bad pagination").
2. For each case, find the expected behavior in the feature's `SPEC.md`.
   - Covered → it needs a test (unit for domain/usecase, integration for repository behavior).
   - Not covered → **ask the user**; do not guess. Add the answer to the SPEC's
     "Edge cases and error responses" before implementing it.
   - Genuinely irrelevant → say why in one line.
3. Write the tests for the covered cases first (see `test-driven-development`).
4. **Before reporting done**, include the table from "Report" in the final message and PR.

## Checklist

**Input (anything crossing the HTTP boundary)**
- missing, `null`, empty string, whitespace-only; leading/trailing whitespace
- exactly at, one below, and one above each min/max length or numeric limit
- wrong type (number as string, array where a scalar is expected), unknown extra fields
- objects where a scalar is expected (`{"$gt": ""}`) — must be rejected by zod before any Mongoose query
- Unicode: Vietnamese diacritics, emoji, NFC vs NFD forms of the same text, case differences in values that must be unique

**IDs and lookups**
- malformed ObjectId, well-formed but nonexistent, ID of an already-deleted document

**Lists, pagination, search**
- zero results, exactly one, exactly one full page, one more than a page
- `page`/`limit` of 0, negative, non-numeric, huge; page past the last one
- search term empty, whitespace, containing regex metacharacters (`.*`, `(`, `\`)

**State and concurrency**
- duplicate create (unique index → `DomainError` → 409), the same request sent twice
- update/delete of something another request just changed or removed
- partial failure midway through a multi-step usecase — what is left behind?

**Numbers and time**
- 0, negative, non-integer, `NaN`, values above `Number.MAX_SAFE_INTEGER`
- invalid dates, timezone boundaries (UTC storage vs local display), start after end

**Failure of dependencies**
- database unreachable or slow; every error path returns the response contract, never a raw stack

**Client (`client/`)**
- every query has loading, error, and empty states; request aborted on unmount or key change
- double click / double submit on mutations; cache correct after a mutation fails
- very long and very short text, both locales (`en`, `vi`), both themes
- keyboard-only use and focus after the action completes

## Report

| Case | Expected behavior | Covered by |
|---|---|---|
| `limit=0` | 400, validation error | `tests/unit/users.test.ts` |
| duplicate email | 409 | `tests/integration/mongo-user-repository.test.ts` |
| emoji in name | not in SPEC | asked user — pending |

An empty "Covered by" cell means the work is not done.
