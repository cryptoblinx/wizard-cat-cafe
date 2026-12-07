# Fork Report: wizard-cat-cafe

**Source:** private working copy (path omitted)
**Target:** this repository
**Date:** 2026-12-07

## Files Removed

- `node_modules/` (dependency install, not source)
- `var/` (local static build; it repeated `src/` and still had the personal ending link)

## Secrets

- No API keys, tokens, passwords, or database URLs were in the source.
- The ending-card link is the placeholder `https://your-domain.com/book` in `src/content/floors.js`. The game does not load an environment file.

## Internal References Replaced

- Personal booking URL in `src/content/floors.js` -> `https://your-domain.com/book` (1 occurrence)
- Company name in the ending card -> "the studio" (1 occurrence)

## Warnings

- [x] Character names in the dialogue are fictional cats and were left as written.
- [x] GLB models and mp3 sounds were scanned as text and did not contain names, home paths, or keys.

## Next Step

Sanitization is recorded in `SANITIZATION_REPORT.md`.
