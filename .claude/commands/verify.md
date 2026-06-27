# Verify Feature

Check that the current feature or recent changes meet the Definition of Done from GUIDELINES.md §14.

## Checklist to run through

- [ ] `bun run build` passes
- [ ] `bun test` passes (run it now)
- [ ] No `any` introduced in application code
- [ ] Schemas are shared (route + form + tests use same Zod schema)
- [ ] Use case exists for each business action (no logic in route handlers)
- [ ] Persistence is behind a repository (no raw SQL in routes/use cases)
- [ ] Expected failures use `Result` / `Option` — not thrown exceptions
- [ ] Route handler is thin: auth → parse → use case → response only
- [ ] Authorization is explicit (not implicit or missing)
- [ ] Validation is explicit (Zod parse at boundary)
- [ ] At least one failure path is tested
- [ ] UI has loading and error states (if applicable)

## How to run

For each item, check the relevant file. Report:
- **PASS** — criteria met
- **FAIL** — criteria not met, with file:line reference
- **N/A** — not applicable for this slice

Run `bun run build` and `bun test` and include their output in the report.

Summarize what changed and what remains risky (GUIDELINES §13.3).
