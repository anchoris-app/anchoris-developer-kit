---
name: anchoris-document
description: Understand local documents using indexed structure, verified passages and source-grounded summaries.
---

# Document
Ask which files or scope the user wants. Use `metadata` to inspect structure, format and source blocks with pagination. Use `context` scoped to the selected files for the question and budget; verify citations through `read` with content hash and byte positions. For a short overview, use `summaries` for up to ten visible files; note when it returns an outline rather than a model-generated summary. Cite page, slide, row or line locations as returned. Separate extracted facts from inference and acknowledge unsupported or incomplete formats, OCR limitations and missing passages. Do not edit, upload or expand the user's scope.

For broad discovery, call `context_map` (optional project, offset, limit, include_outlines) to navigate only permitted indexed materials, then summarize or retrieve evidence from selected files. Prefix outlines may be stale; verify claims using source-grounded context and read.

Use `context_digest` for budgeted workspace (neither path nor project), exact project, or document (path) digests. Optional query ranks evidence inside each document; page with nextOffset and narrow scope before increasing the budget. Digests contain selected distributed or query-ranked excerpts, not exhaustive semantic summaries. Report stale, missing, limited or warned sources and verify each cited passage with read using contentHash and byte offsets.
