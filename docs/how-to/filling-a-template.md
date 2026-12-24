---
title: "Filling a template"
description: "The loop that takes a copied blank template to a document you would ship"
audience: "both"
level: "intermediate"
tags:
  - how-to
  - authoring
  - variants
  - rubric
---

# Filling a template

You have picked a document type, opened its folder under [`templates/`](../../templates/), and copied
the variant you need into your own project. This page is the next step: the loop that gets you from
that blank file to a document you would actually ship.

If you have not done this before, [`docs/getting-started.md`](../tutorials/getting-started.md) walks the whole path
end to end in about fifteen minutes; this page goes deeper on the fill loop specifically. If you have
not chosen a bundle yet, [`docs/choosing-a-template.md`](../reference/choosing-a-template.md) turns "what am I trying
to do" into a bundle name, and [`atlas/atlas.html`](../../atlas/atlas.html) maps the whole catalog. Each
bundle's own `_guide.md` states when its type applies and, just as important, when it does not; if the
guide tells you not to use this type here, that is the guide working, not a wrong turn on your part.

## Read the worked example first

Before you write a single word into the template, open the bundle's `_example.md`. For the PRD bundle
that is [`templates/prd/prd_example.md`](../../templates/prd/prd_example.md); every bundle has one at the
same place, named `<type>_example.md`.

This is worth doing even though it feels like the slow way in. The example and the guidance comments
inside the template are meant to do two different jobs, on purpose. The comments under each heading
(covered below) show you the shape of one section at a time: a short, isolated strong illustration, a
short weak one, and the trap that produces the weak one. The example is supposed to show you the
substance independently of those hints: a complete, real document where every section has to work
together and carry one consistent story, filled by someone who is not simply restating the comment
underneath each heading. That independence is a named convention here, not just a hope: the library's
gate runs a check
([`tools/check-example-independence.py`](../../tools/check-example-independence.py)) specifically to catch
an example that turns out to be a template's own GOOD or WEAK snippets reworded, because that has
shipped here before and it teaches a reader nothing they had not already read once. The check catches
verbatim reuse; it cannot catch the same point paraphrased in different words, and it says so in its own
header, so treat a green run as "no copy-paste was caught," not as proof the example is teaching
something new. A number of bundles also chain their examples across a shared fictional program
(delivery-docs, governance-docs, and qa-docs, among others, follow one "Saved Views" feature and one
"Acme Analytics" program), so reading a family's examples in order shows you how one document's output
becomes the next one's input, on top of showing you one document done well. No `{{placeholder}}` remains
in a shipped example, and any number that is not real data is labeled "illustrative" rather than
presented as fact.

Read the comments for guidance on any one section. Read the example for what "done" looks like as a
whole.

## What is in the file you copied

Open the template file and you will find two layers before any real content. First, YAML frontmatter
with placeholder values: a title, an owner, a status, dates, and two fields worth protecting,
`source_template` and `source_template_version`. Those two say which bundle this document came from
and which version of its shape it used, which is how you (or an agent, or a teammate six months from
now) can tell where a document originated. Fill in the other frontmatter fields; keep these two as
they are.

Second, a "HOW TO FILL THIS IN" preamble, sitting in one HTML comment right after the frontmatter. It
is short and it is the same four steps in every bundle: read each section's guidance comment, replace
the placeholders, write "N/A" plus one line rather than deleting a section that does not apply, and
self-grade against the guide before you delete every comment and ship. Everything below expands on
those four steps.

## The guidance comments

Every section of every template carries an HTML comment directly under its heading. It is invisible
once the document renders (an HTML comment never displays), but it is the actual teaching, and it is
why filling one of these templates is a different experience from filling a blank Google Doc titled
"PRD". Each comment carries the same labeled fields, in the same order:

- **WHAT** the section wants, in a line or two.
- **WHY** it matters, ending with a pointer into the bundle's `_companion.md` for the deeper reasoning
  (for example, "Deep dive: prd_companion.md section 3"). The companion is where the research and the
  citations live; the template only carries the distilled version.
- **ASK** two to four questions to answer while you write, so you are not staring at a blank
  placeholder wondering where to start.
- **GOOD** a short, realistic strong example, usually drawn from that bundle's own worked example.
- **WEAK** the same thing done badly, with a parenthetical naming why it falls short.
- **TRAP** the single anti-pattern most likely to wreck that section specifically.

A table-shaped section (a risk register's Risks table, a test plan's rows) adds two more fields in
place of GOOD and WEAK prose: **PRIORITY**, the legend for a scoring or ordering column, and **ROW
HINT**, what a well-formed row contains, illustrated with a strong and a weak row.

Read the comment before you write the section, not after. It is written to be read first.

## Placeholders

Every fill-in point in every template is written `{{snake_case}}`, so a person or an agent can find
every substitution point in a file by pattern rather than by guessing which prose is a placeholder and
which is instruction. Replace each one with real content. A shipped, filled document has none left; the
bundle's own worked example is the proof that a fully replaced document is achievable and still reads
naturally.

## The N/A rule

If a section genuinely does not apply to what you are writing, do not delete it. Write "N/A" and one
line explaining why it does not apply, and leave the heading in place.

This is not a formality. A deleted section and a considered "N/A" mean opposite things to a reader:
one says nobody thought about this, the other says someone did and decided it did not apply, here is
why. `tools/validate-fill.py` can tell a deleted heading from a kept one. No script can tell an honest
"N/A" from a lazy one, because that judgment needs a human reader, so the discipline is yours to
keep. It is also the difference between a document a reviewer trusts and one they have to
cross-examine.

## Choosing and growing: lean, full, and when to move

Most bundles ship two sizes: `lean`, the minimum genuinely useful version, and `full`, a comprehensive
variant built as a strict superset. Every section in the lean template appears in the full one,
unchanged in name and order; the full variant only adds sections between them. That is what lets a
document grow from lean to full in place, by adding sections, with nothing already written re-authored
or reshuffled.

Default to lean. The README's own guidance is to reach for full only when the cost of being wrong is
high: the work is hard to reverse, it crosses teams, or it carries real security or regulatory weight.
The full template itself repeats the same instruction from the inside: do not pre-fill a full-only
section out of diligence. Add one the moment a real question it answers actually comes up, a
dependency appears, a non-functional requirement gets contested, a rollout needs a flag, not before.

A few bundles depart from the lean and full pattern in one of two ways worth knowing about before you
are confused by what you see on disk. A bundle with only one genuinely useful size, such as
`sprint-retrospective-notes`, ships `_template-lean.md` alone; there is no missing `full` file, the type
simply does not earn a second size. A handful of strategy-docs bundles, such as `product-vision`, ship
named formats (a canvas, a narrative, a PR/FAQ) instead of, or alongside, a size axis, because the
choice that matters for that type is which format fits the audience, not how much detail to include.
When a bundle does this, its `_guide.md` says so under "Pick a variant."

## Adapting a template without breaking it

You will sometimes want to add something a template does not have: an extra table column, an
org-specific compliance line, a section your team always wants. That is fine, and it does not require
permission. What you should not do is rename or reorder a section a template ships you, because that is
the one thing that breaks the nesting contract described above: it is what lets a lean document become
a full one later without a re-author, and it is what lets `source_template_version` mean something if
anyone ever compares your document against a newer version of the same bundle.

So: add sections freely, in the gaps the full variant already shows you (a full-only section can sit
anywhere among the lean ones), or appended at the end. Leave the sections you were given as they are,
in the order you found them, even when one of them ends up saying "N/A." If a bundle's type varies by
context in ways worth knowing (solo versus large team, a regulated setting, a different methodology's
conventions), that guidance lives in the companion's "Adaptations" section; read it before you improvise
your own tailoring.

## The self-grade rubric

Every `_guide.md` ends with a quality rubric: a short checklist you grade your own document against
before anyone else sees it. For the PRD bundle, that is a checklist like "the problem is stated from the
user's point of view, with evidence it is real," "there is a primary success metric and a guardrail,"
and "every guidance comment has been deleted, no placeholders remain." Each bundle's rubric is specific
to what makes that type succeed or fail; read the one in the bundle you are using rather than assuming
they are interchangeable.

Grade it honestly, which means checking each line against the actual document, not against your
intention when you wrote it. A checked box you cannot point to a sentence for is not a passed check. The
rubric is the fast version of the same standard the worked example was held to: no fabricated content,
no section that only looks filled in.

## Before you ship

Once every section is written and the rubric is honestly checked, delete every HTML comment in the
file: the preamble, and every WHAT/WHY/ASK/GOOD/WEAK/TRAP block under every heading. They are guidance
for the person filling the document, not content for the person reading it. Keep the `source_template`
and `source_template_version` frontmatter. What is left should read like an ordinary document in your
project, with no trace that it started as a template, except that it will be a better-shaped one than
most.

## How to tell it worked

A fill has worked when five things are true of the file you are about to ship. You can check all five
by reading it, with no tools:

1. **Every placeholder is replaced.** Search the file for two opening braces and check each match.
   Where a section does not apply, its blank content is replaced by "N/A" and one line of why; an "N/A"
   written above a leftover placeholder still leaves the placeholder in the file.
2. **No `<!--` is left anywhere.** Every guidance comment is gone, including the preamble at the top.
3. **Every heading the template gave you is still there, under its original name.** A section you
   added is fine. A section you deleted or renamed is not, because a reader cannot tell it from one
   nobody considered.
4. **The frontmatter still names its source.** `source_template` and `source_template_version` are
   present and unchanged, and so are the `size` field and, where the template has one, the `format`
   field. Together they say which template the document came from.
5. **You ran the guide's rubric against the text.** Each item you ticked points at a sentence you can
   find.

The tools below check the document's shape. Use the guide's rubric to assess what the sections say.

### The optional check, if you have the repository and Python

The clone ships two tools that help with checks 1 to 4. Run them from the repository root, using
the path to your filled Markdown file in place of `~/my-project/docs/my-feature-prd.md`.

```bash
python tools/strip-template.py ~/my-project/docs/my-feature-prd.md --filled-by "Your Name"
python tools/validate-fill.py ~/my-project/docs/my-feature-prd.stripped.md
```

`strip-template.py` removes every guidance comment and writes the result beside your file, as
`my-feature-prd.stripped.md`. It refuses while placeholders or unterminated comments remain. It stamps
three frontmatter fields, `filled_by`, `fill_method` and `fill_date`. `validate-fill.py` finds the template
your document came from through its frontmatter, then checks the document against it. A document that
has worked looks like this, and the command exits with status 0:

```text
my-feature-prd.stripped.md
  PASS  all 7 declared section(s) present
  PASS  no unfilled placeholders
  PASS  no guidance comments remain
  PASS  provenance complete (source_template, source_template_version, filled_by, fill_method, fill_date)

OK  the document is structurally complete.
      not verified: whether any section says anything worth reading. This checks
      that the shape survived the fill, never that the content is good. That is the
      guide's rubric and a reader, not a script.
```

The last three lines are part of the output, and they are accurate. The tool says nothing about check
5, and it is looser than your own read on checks 1 to 4, so it supports that read rather than replacing
it:

- It matches a heading by a simplified form of its text, so `### SUMMARY!` counts as `## Summary`.
  Keep each heading's level and wording as the template gave it, even though the tool does not insist.
- Both tools recognize `{{owner}}`, `{{Owner}}` and `{{OWNER}}`. A placeholder name can contain ASCII
  letters, digits and underscores. The tools scan Markdown source, including frontmatter and code,
  and ignore placeholder examples inside closed comments. Other brace expressions, such as
  `{{ first + second }}`, can appear in the document. To display a literal opener in rendered prose,
  write `&lt;!--` in the source.
- Of the provenance fields, it insists on `source_template` and the three fill fields. It does not
  insist on `source_template_version`, which check 4 still asks you to keep.
- Where a template's heading is itself a placeholder, as the ADR's `{{title}}` is, any heading at the
  same level satisfies it. That is intended: you are meant to replace that heading's text.

If you deleted the comments by hand instead, `validate-fill.py` reports `provenance incomplete`,
because only `strip-template.py` stamps the three fill fields. Run the strip step on your hand-stripped
file anyway, with `--filled-by`. It finds no comments to remove, stamps the three fields, and writes a
`.stripped.md` copy for you to check and ship.

## When it does not work

Most failures are one of a few kinds, and each has a fix.

**The guide says this is the wrong document.** Stop and choose another type. The guide's "when not to
use" list exists for this moment. [`docs/choosing-a-template.md`](../reference/choosing-a-template.md)
turns the job you have into a bundle name.

**You cannot answer a section's questions.** The `ASK` questions in a section's comment are what its
content is made of. If you cannot answer them, that is a finding. Either the section does not apply,
and it gets "N/A" with one line of why, or the answer is not known yet, and the section should say
what is unknown and who can answer it. Do not fill it with plausible prose. That is the one result
worse than an empty section, because it looks finished.

**A check from `validate-fill.py` fails.** Each failure line names its own fix:

| The line says | What happened | What to do |
|---|---|---|
| `missing 1 of 7 declared section(s): Summary` | A heading the template declares is gone, usually because it was deleted or renamed. | Put the heading back under its original name. If the section does not apply, replace its blank content with "N/A" and a reason. |
| `missing 10 of 17 declared section(s): ...`, far more than you touched | The tool is comparing against the wrong variant. With no `size` field, it compares against every section the bundle has, full-only ones included. With no `format` field, it compares against the bundle's default format, and a `format` changed to another real format compares against that one. | Restore `size` (and `format`, if the template had one) to the value the copied template carried. Do not add sections to satisfy the list. |
| `NOTE  extra section(s) not in the template: ...` | A heading in your document matches no section the template declares. It may be one you added, or the new name of one you renamed. | Nothing, if you added it: adding a section is allowed. If it is a renamed heading, a `missing` line will name the original; restore that name. |
| `13 unfilled placeholder(s): date, doc_version, ...` | A `{{placeholder}}` is still in the text. | Replace each one, or replace its section's blank content with "N/A" and a reason. |
| `8 guidance comment(s) remain` | Guidance comments are still in the file. | Run `strip-template.py`, or delete them by hand. |
| `unterminated guidance comment at line 42` | A comment opener has no closing `-->` before the next opener or the end of the file. | Go to that line and close the comment or remove the unfinished guidance. |
| `provenance incomplete, missing filled_by, fill_method, fill_date` | Nobody stamped who filled the document and when. | Run `python tools/strip-template.py <your file> --filled-by "Your Name"`, then check the `.stripped.md` file it writes. |
| `no YAML frontmatter, so there is nothing to say where this came from` | The frontmatter block at the top was deleted. | Rebuild it with your own values for title, owner and dates, and copy `source_template`, `source_template_version`, `size` and any `format` exactly from the template. Pasting the template's blank block back in brings its placeholders back too. |
| `frontmatter carries no source_template, so this is not a document filled from this library` | The `source_template` line was removed. | Restore it from the template you copied. |
| `no bundle named ...`, `has no format ...` or `has no size ...` | A frontmatter value names a bundle, format or size the library does not have, usually after a typo. | Copy the value exactly from the template you started from. |
| `ERROR  no such file` | The path is wrong. | Check the path. A relative path is read from the folder you run the command in, which is the repository root. |
| `sections.json is missing` | Your clone is incomplete or was edited. | Run `git status` in the clone, or clone it again. |

**`strip-template.py` prints `REFUSED` and exits 2.** The message identifies placeholders, an
unterminated comment, or markup that would appear after stripping and stamping. Repair the reported
issue and run the command again. If it points to `--filled-by`, use an identity without template
syntax. The refusal leaves the input and any existing output file untouched.

**Saving a half-finished document.** Keep the draft as the file you are editing, with its guidance
comments in place, and run `strip-template.py` only when you are ready to ship. If a workflow needs the
tool to write a draft, pass `--allow-placeholders`. When placeholders remain and comments are well
formed, it copies the draft byte for byte, adds no fill stamps and prints `partial save`. Once you fill
the placeholders, the tool strips and stamps as usual. An unterminated comment still causes refusal.
Before 2026-11-30
this flag stripped the comments, so a draft saved with it before then has lost its guidance; copy the
missing comments back from the template you started from.

**A section is reported missing that you never had.** `validate-fill.py` checks your document against
the bundle's current template, not the version your document records in `source_template_version`. If
the bundle gained a section since you copied it, that section shows as missing. The bundle's
`_history.md` lists what changed in each version. Either add the new section and update
`source_template_version` to match, or keep the old version and accept that the current check will keep
reporting that section. To check against the version you filled from, run the tool from a checkout of
the release that shipped it.

Agents filling a document reach the same two checks through the skills or the MCP server's
`validate_fill` and `stamp_and_strip` tools. [`AGENTS.md`](../../AGENTS.md) describes both routes.

## What this cannot tell you

Everything above describes the mechanics of filling a template well: the comments, the rubric, the
nesting rule. None of it is a claim that a well-filled document produces a good outcome for your
product. The library's efficacy runs have not shown that a document which passes its own rubric
performs any better than one that does not. The gate that runs in
this repository checks that a bundle's structure holds; it has no way to check that your filled-in
content is right, and [`docs/what-the-gate-proves.md`](../explanation/what-the-gate-proves.md) is the full, honest
account of that boundary. That judgment stays yours.

## Where to go next

- [`docs/getting-started.md`](../tutorials/getting-started.md) - the fifteen-minute path, start to finished document
- [`docs/choosing-a-template.md`](../reference/choosing-a-template.md) - from a job to be done to a bundle name
- [`docs/what-the-gate-proves.md`](../explanation/what-the-gate-proves.md) - what is enforced, what is argued, and what
  is not measured at all
- [`STATE.md`](../../STATE.md) - what is actually true of this repository today; it outranks every other
  document, including this one
