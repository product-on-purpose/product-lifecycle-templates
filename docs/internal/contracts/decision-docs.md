# Family Contract: decision-docs

Status: adopted 2026-07-21 ([ADR 0022](../decisions/0022-adopt-decision-docs-family-contract.md))
Applies to: every bundle declaring `family: decision-docs` in its meta
Members at adoption: rfc, adr, sdd
Joined since: spike-report (2026-09-12, admitted by [ADR 0048](../decisions/0048-one-named-source-clears-the-admission-test.md)), trade-study (2026-10-15, with no record needed under [ADR 0022](../decisions/0022-adopt-decision-docs-family-contract.md)'s consequence for a further member)
Modeled on: the delivery-docs family contract (the first adopted), on the pm-skills family-contract pattern
Version: 0.1.0 (changes to this contract require a decision record; see the change note at the end)

## 1. Membership

A bundle belongs to this family when its document type is a **technical decision-or-design artifact of the develop phase**: it proposes a technical decision, records one, or describes the design that implements it. The family's three founding roles are distinct and complementary:

- an **RFC** proposes a decision and gathers feedback, before the decision is made;
- an **ADR** records a decision and its consequences, after it is made and immutably;
- an **SDD** (software design document) describes how a system will be built.

*(Clarified 2026-12-02. This section said "the family's three roles", and read alone that suggested a fourth member was a problem. [ADR 0022](../decisions/0022-adopt-decision-docs-family-contract.md) settled the opposite at adoption: a further member joins with no contract change unless it declares a different phase or size shape. One session read this section without the ADR and overrode a correctly ranked candidate. Two members have joined on that reading, and they work upstream of the three founding roles:)*

- a **spike report** investigates the question that precedes a decision;
- a **trade study** compares a named set of options against weighted criteria and recommends one, leaving the recorded decision to an ADR.

Each member must state its position against the RFC, ADR and SDD roles (for those three, against the other two) in its companion's Relationships section, because the most common real-world failure around these artifacts is conflating them (writing an RFC and calling it a design doc, or burying an architecturally significant decision in a design doc instead of recording it as an ADR). A candidate type whose job is not to propose, record, or describe a technical decision or design, or to investigate or compare the options for one, belongs in another family.

## 2. Required catalog metadata and allowed values

Every member's `<type>_meta.yaml` carries the full field set defined by the [metadata schema](../../../tools/meta.schema.json) (methodology B5), with these family-specific constraints:

| Field | Allowed values for this family |
|---|---|
| family | `decision-docs` |
| phase | `develop` (if a candidate member's phase differs, it belongs in another family) |
| methodology | **Descriptive, not gated** (the delivery-docs / [ADR 0020](../decisions/0020-adopt-delivery-docs-family-contract.md) lesson, adopted here from the start). Each member declares what it honestly leans on; the three founding members are `generic` (an RFC, an ADR, and a design doc are methodology-agnostic instruments), and a later member is free to declare otherwise rather than have the truth bent to a rule: `spike-report` declares `agile` and `trade-study` declares `methodology-agnostic`. |
| sizes_available | `[lean, full]`, or `[lean]` for a type the catalog marks single-size |
| status | `beta` until the maintainer judges the bundle settled; then `stable` eligible ([ADR 0055](../decisions/0055-retire-the-zero-fills-disclosure.md)) |
| pairs_with | the pm-skills skill ID(s) this template serves, or `[]`; every value must resolve against the pinned skill-ID list. `adr` pairs with `develop-adr` and `spike-report` with `develop-spike-summary`; `rfc`, `sdd` and `trade-study` are `[]`, because no matching skill exists (for `rfc` and `sdd`, findings EC-3 and its sdd sibling in `STATE.md`). |

## 3. Structural obligations (gate-checkable)

1. **The eight files.** Every member ships all eight roles: template-lean, template-full (where two sizes exist), companion, guide, example, meta.yaml, history, research-log; filenames prefixed `<type>_`.
2. **Nesting.** Where two sizes exist, the lean variant's H2 sections are a strict ordered subset of the full variant's; shared sections keep name and order. Single-size members are exempt from nesting, not from anything else.
3. **Guidance comments.** Every section of every variant carries the Approach A comment (WHAT, WHY with a companion pointer, ASK, GOOD, WEAK, TRAP; PRIORITY and ROW HINT for table sections), parseable under the comment grammar. A "How to fill this in" preamble sits inside each variant's opening comment block. *(Clarified 2026-10-12, the maintainer's call. This said the preamble "opens each variant", yet every member's variants open with frontmatter, and each places the preamble inside its first comment block. The same wording in `discovery-docs` led a review lens to file a false finding, and was clarified there on 2026-09-30.)*
4. **Companion skeleton.** All 11 sections of methodology section 5, in order; an inapplicable section says so in one line rather than being dropped.
5. **Guide shape.** When to use; when NOT to use; pick a variant; a self-gradable quality rubric; at least two named anti-patterns.
6. **Citations.** Methodology section 6 in full: numbered, reliability-tagged, anchored, hyperlinked, cited inline, no padded entries, retrieval qualifiers on any source not directly fetched.
7. **Example.** One fully worked instance, no placeholders, illustrative figures labeled, provenance frontmatter stamped.

## 4. The distinct-jobs rule (family-specific)

Unlike the `delivery-docs` family, whose members chain on one shared scenario to demonstrate traceability, `decision-docs` members' examples are **deliberately independent**, each a different real decision or design, because the family's teaching value is the *distinction* between the three roles rather than a single thread running through them. RFC-0001 is a real (accepted) proposal in this repo, the ADR examples are real repository decisions, and the SDD example is a worked design. What the family requires instead is a **cross-reference rule**: each member's companion must correctly place it against the other two (RFC proposes, ADR records, SDD describes), and must not overstate the boundaries (much of the industry uses "RFC" and "design doc" interchangeably, which is honest; only the ADR is categorically distinct). An accepted RFC's outcome is what an ADR is written from; a significant decision inside an SDD belongs also in an ADR. A member that blurs these roles is out of contract even if every file exists.

## 5. Shareable-boundary rule

Template body (headings, placeholders, tables) is the reusable shape; guidance lives only in comments; example content never leaks into templates; meta describes the asset, never the filled instance. A member whose guide has grown explanatory (companion material) or whose companion has grown procedural (guide material) is out of contract even if every file exists.

## 6. Enforcement

The gate enforces section 2 and the mechanical part of section 3. **Family check letter K** validates section 2's family-specific values for every declared member (`phase: develop`, a `beta`/`stable` status, and a `[lean, full]` or `[lean]` size shape) and that this contract file resolves; methodology is descriptive and is not gated (see section 2). Of section 3's obligations, the eight files (3.1), nesting (3.2), citations (3.6), and the clean example (3.7) are enforced by checks A, C, E, and D respectively; guidance comments (3.3), the companion skeleton (3.4), and guide shape (3.5) have no mechanical check yet and are review obligations at authoring time. Sections 4 and 5 are likewise review obligations at authoring time and audit obligations thereafter. A member failing this contract is not "in the family with issues"; it is out of the family until green, and the catalog count reflects that.

## Change note

**2026-12-02: the membership text catches up with the members, and no admission rule moves.** Section 1
named three roles and section 2 said "all three current members", though `spike-report` and `trade-study`
had joined. Section 2 also said only `adr` pairs with a skill, though `spike-report` pairs with
`develop-spike-summary`. Section 1 now names the two later members, with a dated note pointing at ADR
0022, which already admitted further members without a contract change. The exclusion sentence gains
"or to investigate or compare the options for one", which describes what was admitted rather than
widening the test: both members were admitted under ADR 0022 before this edit. The Relationships
obligation is unchanged, and both later companions already meet it. No version moves, because no
obligation changed. The maintainer approved the exact text on 2026-12-03, exclusion sentence included.

**2026-10-12: a wording clarification, with no obligation changed.** Section 3 said a "How to fill this
in" preamble "opens each variant". Every member's variants open with frontmatter and carry the preamble
inside their first comment block. Section 3 now says so, with a dated note beside the sentence. The same
wording in `discovery-docs` led a review lens to file a false finding, and was clarified there on
2026-09-30. The maintainer chose this on 2026-10-12 after reading the exact text. No version moves, because
no obligation changed.

**0.1.0 (2026-07-21, [ADR 0022](../decisions/0022-adopt-decision-docs-family-contract.md)):** adopted, enforced by gate check K, the second family contract after `delivery-docs`. Adopted with methodology descriptive from the start, carrying forward the [ADR 0020](../decisions/0020-adopt-delivery-docs-family-contract.md) lesson rather than re-learning it: a field that describes what a template leans on is not a membership criterion. The family grew to three members (`sdd` landed the same week as this contract) before the contract was written, so the contract describes a set that already exists rather than constraining one yet to be built.
