---
name: anchoris-recall
description: Recover earlier decisions, thoughts and changes from the user's authorized Anchoris workspace and version history.
---

# Recall
Use only the workspace and dates authorized by the user. Search current materials with `search` and archived text with `search_history` (query, optional folder, after, before). If the user does not specify a time range, explain the default search-history period. Use `history` with the returned path and version ID to verify any historical statement; use `compare` only for known version IDs or current. Read current evidence using `read`. Report dates, original paths and version IDs for historical evidence; clearly distinguish historical decisions from current facts. If history is disabled, locked, or has no results, say so and use current sources only with the user's permission. Never infer a missing decision, bypass exclusions or send evidence elsewhere.

For a known file at an explicit past instant, use `temporal_context` with path and an ISO timestamp including time zone. Treat its answer as the latest recorded version, not proof of the file's continuous state. Cite the full snapshot ID and observed time. A not-recorded state is unknown, not evidence of absence.
