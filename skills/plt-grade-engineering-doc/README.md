---
title: "plt-grade-engineering-doc"
---

# `plt-grade-engineering-doc`

The library's grading skill for engineering, quality, governance, process and communication documents. It
takes a document that already exists, such as a risk register, a test plan, an ADR or a runbook, and grades
it against that document type's own researched rubric. It returns an itemized report card that quotes the
document's own text as evidence. It does the same job as [`plt-grade-doc`](../plt-grade-doc/), which covers
the product documents. Only the types its description lists differ.

[`plt-fill-engineering-doc`](../plt-fill-engineering-doc/) runs template to document. This runs document to
rubric.

**This skill is generated, apart from this README.** Its `SKILL.md` and `references/` are derived from
`plt-grade-doc` by [`tools/gen-skill-descriptions.py`](../../tools/gen-skill-descriptions.py). Edit that
skill, then run the generator. Why the library has four skills rather than two is recorded in
[ADR 0093 (skill triggers split by family group and generated from the manifest)](../../docs/internal/decisions/0093-skill-triggers-split-by-family-group-and-generated-from-the-manifest.md).

## Inventory

- [`SKILL.md`](SKILL.md) - the skill definition an agent framework loads
- [`references/`](references/) - the report card format, the detailed grading procedure, the EV-3 feedback
  form, and a real report card from the first run. Loaded on demand, not up front
