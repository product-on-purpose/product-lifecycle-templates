#!/usr/bin/env python3
"""
validate-fill.py - check a filled document against the template it came from.

WHAT IT ANSWERS.
Four questions, in the order they matter: is every section the template declares still present, is
anything still unfilled, is the guidance gone, and does the document say where it came from. It is
LP-1's step 7, and it is the first check in this repository that can be run against a document that
does not live in this repository.

WHY IT NEEDED sections.json FIRST.
The completeness question is "does this document still have the sections its template declared", and
until [ADR 0044](../docs/internal/decisions/0044-the-section-schema-is-a-second-generated-artifact.md)
nothing knew what a template declared without re-parsing its guidance comments. That is why the LP-1
spec wrote "section-schema completeness WHEN AVAILABLE": it was not. It is now, so the check is not
optional here.

WHAT IT DELIBERATELY DOES NOT DO.
It does not grade. Whether a section says anything worth reading is LP-2's job and a human's; this
tool only reports whether the section is there. A document can pass every check here and be empty
prose under every heading, and the output says so rather than implying otherwise.

HOW IT FINDS THE TEMPLATE.
From the document's own frontmatter: `source_template` names the bundle, `size` names the variant, and
`format` names the format when the bundle ships more than one (ADR 0028). All three are stamped into
every variant by the templates themselves, so a document filled from this library carries them without
anyone adding anything. A document that carries none of them is not from this library and is reported
as such rather than guessed at.

Usage:
    python tools/validate-fill.py FILE
    python tools/validate-fill.py FILE --json

Exit 0 if the document validates; 1 on a usage or lookup error; 2 if any check fails.
"""
import argparse
import json
import os
import re
import sys

from fill_completion import remaining_placeholders, scan_comments, unclosed_comment_message

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(SCRIPT_DIR, ".."))
SECTIONS_PATH = os.path.join(ROOT, "sections.json")

GREEN = "\033[32m"
RED = "\033[31m"
YELLOW = "\033[33m"
DIM = "\033[2m"
OFF = "\033[0m"

FRONTMATTER_RE = re.compile(r"^---\r?\n(.*?)\r?\n---[ \t]*\r?\n", re.S)
HEADING_RE = re.compile(r"^(#{1,6})[ \t]+(.*\S)[ \t]*$", re.M)
# The generated heading IDs use the spelling of placeholders in the blank template.
PLACEHOLDER_RE = re.compile(r"\{\{([a-z0-9_]+)\}\}")


def slug(title):
    """Must match tools/gen-sections.py exactly, or every lookup misses."""
    t = PLACEHOLDER_RE.sub(r"\1", title).lower()
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    return t or "section"


def frontmatter(text):
    m = FRONTMATTER_RE.match(text)
    if not m:
        return None, text
    body = text[m.end():]
    fields = {}
    for line in m.group(1).split("\n"):
        km = re.match(r"^([a-z_]+):\s*(.*)$", line)
        if km:
            fields[km.group(1)] = km.group(2).strip().strip('"').strip("'")
    return fields, body


def load_schema():
    if not os.path.isfile(SECTIONS_PATH):
        return None
    with open(SECTIONS_PATH, encoding="utf-8") as f:
        return json.load(f)


def find_variant(schema, bundle, fmt, size):
    """The declared section list for one (bundle, format, size), or an error string."""
    entry = next((b for b in schema["bundles"] if b["bundle"] == bundle), None)
    if entry is None:
        return None, ("no bundle named " + repr(bundle) + " in sections.json; known bundles are "
                      + ", ".join(sorted(b["bundle"] for b in schema["bundles"])[:6]) + ", ...")
    fmt = fmt or entry.get("default_format") or "default"
    formats = entry["formats"]
    if fmt not in formats:
        return None, ("bundle " + bundle + " has no format " + repr(fmt) + "; it ships "
                      + ", ".join(sorted(formats)))
    block = formats[fmt]
    if size and size not in block["sizes"]:
        return None, ("bundle " + bundle + " format " + fmt + " has no size " + repr(size)
                      + "; it ships " + ", ".join(block["sizes"]))
    declared = [s for s in block["sections"] if not size or size in s["in_sizes"]]
    return declared, None


def validate(path):
    """(ok, list of (level, message)) where level is 'pass', 'fail' or 'note'."""
    with open(path, encoding="utf-8") as f:
        text = f.read()
    out = []
    fields, _ = frontmatter(text)

    if fields is None:
        return False, [("fail", "no YAML frontmatter, so there is nothing to say where this came from")]

    bundle = fields.get("source_template")
    if not bundle:
        return False, [("fail", "frontmatter carries no source_template, so this is not a document "
                                "filled from this library (or the field was removed)")]

    schema = load_schema()
    if schema is None:
        return False, [("fail", "sections.json is missing; run python tools/gen-sections.py")]

    declared, err = find_variant(schema, bundle, fields.get("format"), fields.get("size"))
    if err:
        return False, [("fail", err)]

    without_comments, comments, unclosed_line = scan_comments(text)
    _, body = frontmatter(without_comments)

    # 1. Completeness. Headings present in the document, by the same slug the schema uses.
    #
    # Only headings at a level the schema actually declares are candidates for "extra". Most
    # variants' H1 is the document title and carries no guidance, so it is not a section; counting
    # it would put a spurious "extra section" note on every document ever validated. Where a bundle
    # DOES attach guidance to its H1 (adr and release-notes do), level 1 is in the declared set and
    # an unexpected H1 is flagged normally.
    # A declared title that IS a placeholder cannot be matched by id, because filling the document
    # replaces the very text the id was slugged from. `adr` declares an H1 of `{{title}}` and
    # `release-notes` one of `{{product}} {{version}}`, so EVERY document filled from either was
    # reported as missing a section it plainly had, and its real H1 reported as extra. Found on the
    # first run against a real document rather than a fixture: the test suite used `prd`, whose
    # headings carry no placeholders, so the whole suite passed over a validator that could not pass
    # two of the twenty-seven bundles. Those sections are satisfied by a heading at the same LEVEL.
    declared_levels = {s["level"] for s in declared}
    seen = [(len(m.group(1)), slug(m.group(2))) for m in HEADING_RE.finditer(body)]
    present = {sid for level, sid in seen}

    by_id = [s for s in declared if not PLACEHOLDER_RE.search(s["title"])]
    by_level = [s for s in declared if PLACEHOLDER_RE.search(s["title"])]
    claimed = {s["id"] for s in by_id}

    missing = [s for s in by_id if s["id"] not in present]
    matched_by_level = set()
    for s in by_level:
        free = [sid for lvl, sid in seen
                if lvl == s["level"] and sid not in claimed and sid not in matched_by_level]
        if free:
            matched_by_level.add(free[0])
        else:
            missing.append(s)
    extra = ({sid for level, sid in seen if level in declared_levels}
             - claimed - matched_by_level)
    if missing:
        out.append(("fail", "missing " + str(len(missing)) + " of " + str(len(declared))
                    + " declared section(s): " + ", ".join(s["title"] for s in missing[:6])
                    + ("..." if len(missing) > 6 else "")))
    else:
        out.append(("pass", "all " + str(len(declared)) + " declared section(s) present"))
    if extra:
        # Extra sections are legal (the LP-1 spec allows a filled document to grow), so this is a
        # note rather than a failure. It is reported because a heading the template never declared
        # is also what a typo looks like.
        note = "extra section(s) not in the template: " + ", ".join(sorted(extra)[:6])
        if fields.get("extends_template") in ("true", "True", "yes"):
            note += " (declared via extends_template)"
        out.append(("note", note))

    # 2. Placeholders, counted after comments are stripped, for the reason strip-template states.
    left = remaining_placeholders(without_comments)
    if left:
        out.append(("fail", str(len(left)) + " unfilled placeholder(s): " + ", ".join(left[:8])
                    + ("..." if len(left) > 8 else "")))
    else:
        out.append(("pass", "no unfilled placeholders"))

    # 3. Guidance comments.
    if unclosed_line is not None:
        out.append(("fail", unclosed_comment_message(unclosed_line)))
    if comments:
        out.append(("fail", str(comments) + " guidance comment(s) remain; run "
                    "python tools/strip-template.py before shipping"))
    elif unclosed_line is None:
        out.append(("pass", "no guidance comments remain"))

    # 4. Provenance. source_template got us here, so it exists; the fill record is what may not.
    have = [k for k in ("source_template", "source_template_version", "filled_by", "fill_method",
                        "fill_date") if fields.get(k)]
    lack = [k for k in ("filled_by", "fill_method", "fill_date") if not fields.get(k)]
    if lack:
        out.append(("fail", "provenance incomplete, missing " + ", ".join(lack)
                    + "; strip-template.py --filled-by stamps all three"))
    else:
        out.append(("pass", "provenance complete (" + ", ".join(have) + ")"))

    ok = not any(level == "fail" for level, _ in out)
    return ok, out


def main(argv=None):
    ap = argparse.ArgumentParser(
        prog="validate-fill.py",
        description="Check a filled document against the template it declares it came from.")
    ap.add_argument("file")
    ap.add_argument("--json", action="store_true", help="machine-readable output")
    args = ap.parse_args(argv)

    if not os.path.isfile(args.file):
        print(RED + "ERROR" + OFF + "  no such file: " + args.file)
        return 1

    ok, findings = validate(args.file)

    if args.json:
        print(json.dumps({"file": os.path.basename(args.file), "ok": ok,
                          "findings": [{"level": l, "message": m} for l, m in findings]},
                         indent=2))
        return 0 if ok else 2

    print(os.path.basename(args.file))
    for level, message in findings:
        mark = {"pass": GREEN + "PASS" + OFF, "fail": RED + "FAIL" + OFF,
                "note": YELLOW + "NOTE" + OFF}[level]
        print("  " + mark + "  " + message)
    print()
    if ok:
        print(GREEN + "OK" + OFF + "  the document is structurally complete.")
        print(DIM + "      not verified: whether any section says anything worth reading. This checks"
              "\n      that the shape survived the fill, never that the content is good. That is the"
              "\n      guide's rubric and a reader, not a script." + OFF)
    else:
        print(RED + "FAILED" + OFF + "  the document is not ready to ship.")
    return 0 if ok else 2


if __name__ == "__main__":
    sys.exit(main())
