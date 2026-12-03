# INDEX - product-lifecycle-templates

> Generated from `library.json` + component frontmatter by `gen-index` and
> drift-checked (G4). Edit the source, not this file. Overview and positioning are
> in [`README.md`](README.md); agent guidance is in [`AGENTS.md`](AGENTS.md).

**Tier:** Gold (advanced). Standard 0.17. Version 0.29.0. Self-validating: `npx agent-skills-toolkit .`.

## Components

### Skills (4)

- [`plt-fill-engineering-doc`](skills/plt-fill-engineering-doc/) - Selects and fills a product-document template from a 61-bundle library, then grades it on that type's rubric. Use when writing a risk register, RAID log, issue log, change log, KPI dashboard, tracking plan, data dictionary, test plan, test case, traceability matrix, browser or device support matrix, bug report, test summary report, ADR, RFC, software design document, spike report, trade study, definition of done or ready, design or product principles, test strategy, runbook, launch checklist, production readiness review, business continuity plan, incident postmortem, retrospective, or status report.
- [`plt-fill-template`](skills/plt-fill-template/) - Selects and fills a product-document template from a 61-bundle library, then grades it on that type's rubric. Use when writing a PRD, epic, user stories, use case, acceptance criteria, product or sprint backlog, change request, release notes, internal announcement, product vision, strategy or roadmap, Business Model Canvas, Lean Canvas or Lean UX Canvas, Value Proposition Canvas, positioning statement, competitive analysis, OKRs, North Star metric, problem statement, design brief, user research plan or report, project brief, business case, persona, or experiment design or readout.
- [`plt-grade-doc`](skills/plt-grade-doc/) - Grades a product document on its type's rubric, with three fixes worth an hour. Use for a review, critique, second opinion or score of a PRD, epic, user stories, use case, acceptance criteria, product or sprint backlog, change request, release notes, internal announcement, product vision, strategy or roadmap, Business Model Canvas, Lean Canvas or Lean UX Canvas, Value Proposition Canvas, positioning statement, competitive analysis, OKRs, North Star metric, problem statement, design brief, user research plan or report, project brief, business case, persona, or experiment design or readout.
- [`plt-grade-engineering-doc`](skills/plt-grade-engineering-doc/) - Grades a product document on its type's rubric, with three fixes worth an hour. Use for a review, critique, second opinion or score of a risk register, RAID log, issue log, change log, KPI dashboard, tracking plan, data dictionary, test plan, test case, traceability matrix, browser or device support matrix, bug report, test summary report, ADR, RFC, software design document, spike report, trade study, definition of done or ready, design or product principles, test strategy, runbook, launch checklist, production readiness review, business continuity plan, incident postmortem, retrospective, or status report.

### Subagents (0, Claude-only)

- none

### Commands (0)

- none

## Manifests

- [`library.json`](library.json) - authored canonical cross-agent manifest (the source of truth).
- [`.claude-plugin/plugin.json`](.claude-plugin/plugin.json) - Claude Code native manifest (generated; do not hand-edit).

## Documentation and governance

- [`README.md`](README.md) - overview, positioning, quickstart.
- [`CHANGELOG.md`](CHANGELOG.md) - full technical history; [`RELEASE-NOTES.md`](RELEASE-NOTES.md) - curated, user-facing notes.
- [`docs/`](docs/) - Diataxis docs (reference, how-to, explanation).
- [`docs/internal/decisions/`](docs/internal/decisions/) - ADRs.
- [`templates/`](templates/) - scaffolder templates.
- [`scripts/`](scripts/) - the Node validation spine (conformance checks, generators, gate, evaluate).
