---
title: "plt-fill-engineering-doc"
---

# `plt-fill-engineering-doc`

The library's template-filling skill for engineering, quality, governance, process and communication
documents: risk registers, test plans, ADRs, runbooks, postmortems, status reports and the rest of that
group. It does the same job as [`plt-fill-template`](../plt-fill-template/), which covers the product
documents. Only the types its description lists differ. For a document that already exists, the other skill
is [`plt-grade-engineering-doc`](../plt-grade-engineering-doc/).

**This skill is generated, apart from this README.** Its `SKILL.md` is derived from `plt-fill-template` by
[`tools/gen-skill-descriptions.py`](../../tools/gen-skill-descriptions.py). Edit that skill, then run the
generator. Why the library has four skills rather than two, and how the types were divided between them, is
recorded in
[ADR 0093 (skill triggers split by family group and generated from the manifest)](../../docs/internal/decisions/0093-skill-triggers-split-by-family-group-and-generated-from-the-manifest.md).

## Inventory

- [`SKILL.md`](SKILL.md) - the skill definition an agent framework loads
