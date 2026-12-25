#!/usr/bin/env python3
"""
strip-template.py - turn a filled template into a shippable document.

WHAT IT DOES.
Removes every guidance comment, stamps the provenance fields that record who filled the document and
when, and refuses to finish while `{{placeholders}}` remain. It is the last step of the LP-1 fill flow
and works standalone, because a person who filled a template by hand in an editor needs exactly this
and nothing else.

WHY IT REFUSES RATHER THAN WARNS.
A template that ships with `{{owner}}` still in it is the failure this whole library is trying to avoid:
a document that looks complete and is not. The methodology's own rule is that an inapplicable section
gets "N/A" plus one line of why, never deletion and never a leftover placeholder. So an unfilled
placeholder is an error by default, and `--allow-placeholders` exists only for the partial-save
workflow, where the comments are the resume state and the document is not being shipped yet. A partial
save writes the document back unchanged, comments and all, and stamps nothing (fixed 2026-11-30; before
that it stripped the comments, contrary to this paragraph).

WHY THE COMMENTS ARE THE RESUME STATE.
Guidance comments are what tells an author what each section wants. Stripping them is irreversible
against the filled copy, so this tool defaults to writing a separate output rather than editing in
place. `--in-place` is available and says what it is.

PROVENANCE, AND WHAT WAS ALREADY THERE.
Every one of the 58 template variants already carries `source_template` and `source_template_version`
in its instance frontmatter (measured 2026-09-05, 58/58). What no template carries is any record of the
fill itself. This tool adds three keys, and only these three:

    filled_by     who filled it: a person, or an agent identity
    fill_method   how: interview, batch, or manual (defined below)
    fill_date     when: ISO 8601, stamped at strip time

THE THREE FILL METHODS, WHICH WERE ENFORCED BEFORE THEY WERE DEFINED.
`FILL_METHODS` has gated `--fill-method` since this tool shipped, and until 2026-09-11 the only
description of the three values anywhere in the repository was the word "how" on the line above. A
value a gate enforces and no document defines is a value every caller guesses at, so two agents
filling the same way stamp different words and the field stops being comparable. They mean:

    interview   a person answered questions section by section and the answers were written down as
                they came. The distinguishing feature is a HUMAN IN THE LOOP PER SECTION: somebody
                was asked, and the document records what they said. This is the path
                `plt-fill-template` walks by default, and it is the only method whose content is
                sourced from a person rather than from documents.

    batch       an agent filled the document in one pass from material it already had (a transcript,
                a ticket, a prior document, a repository). No per-section human input. The content is
                derived from sources, not elicited. `docs/releases/v0.6.0.md` is the worked example
                in this repository and carries `fill_method: batch` for exactly this reason.

    manual      a person typed it themselves, without an interview structure and without an agent
                doing the drafting. The default, because it is the honest answer when nobody can say
                which of the other two happened.

The test is WHERE THE CONTENT CAME FROM, not who ran the command. An agent that interviews a person
section by section stamps `interview`, not `batch`; a person who pastes in a document an agent wrote
stamps `batch`, not `manual`. When two apply, stamp the one that supplied the most content, and when
that is genuinely unclear stamp `manual` rather than inventing precision.

They are appended after the existing provenance pair rather than inserted at the top, so a diff against
the template shows the fill as an addition in one place.

Usage:
    python tools/strip-template.py FILE --filled-by "Jane Doe"
    python tools/strip-template.py FILE --filled-by agent:claude --fill-method batch --out ship.md
    python tools/strip-template.py FILE --in-place --allow-placeholders   # partial save

Exit 0 stripped or saved a partial draft; 1 on a usage or file error; 2 on refusal.
"""
import argparse
import datetime
import os
import re
import sys
from pathlib import Path

from fill_completion import remaining_placeholders, scan_comments, unclosed_comment_message

GREEN = "\033[32m"
RED = "\033[31m"
DIM = "\033[2m"
OFF = "\033[0m"

FRONTMATTER_RE = re.compile(r"^(---\r?\n)(.*?)(\r?\n---[ \t]*\r?\n)", re.S)
# The provenance pair every variant already carries; the fill keys are appended after it.
ANCHOR_RE = re.compile(r"^source_template_version:.*$", re.M)

FILL_METHODS = ["interview", "batch", "manual"]


def write(path, text):
    # newline="\n" because .gitattributes pins *.md to LF and a filled document is committed like
    # any other. Writing platform newlines here would rewrite the whole file on the next commit.
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def stamp(front, filled_by, fill_method, today):
    """The frontmatter with the three fill keys set, replacing any existing or placeholder values.

    The three are inserted as ONE block in declared order. Inserting them one at a time after the same
    anchor reverses them, which is not wrong but reads as carelessness in a file whose whole job is to
    look deliberate.
    """
    fields = [("filled_by", '"' + filled_by + '"'), ("fill_method", fill_method), ("fill_date", today)]
    new = []
    for key, value in fields:
        line = key + ": " + value
        existing = re.compile(r"^" + key + r":.*$", re.M)
        if existing.search(front):
            front = existing.sub(lambda _m, l=line: l, front, count=1)
        else:
            new.append(line)
    if new:
        block = "\n" + "\n".join(new)
        m = ANCHOR_RE.search(front)
        if m:
            front = front[:m.end()] + block + front[m.end():]
        else:
            # No provenance pair to anchor to: not a document from this library, but stamping is
            # still the right outcome, so append rather than fail.
            front = front.rstrip("\n") + block
    return front


def main(argv=None):
    ap = argparse.ArgumentParser(
        prog="strip-template.py",
        description="Strip guidance comments from a filled template and stamp fill provenance.")
    ap.add_argument("file", help="the filled markdown file")
    ap.add_argument("--filled-by", default=None,
                    help="who filled it (a person, or an agent identity like agent:claude)")
    ap.add_argument("--fill-method", default="manual", choices=FILL_METHODS,
                    help="how it was filled (default: manual)")
    ap.add_argument("--out", default=None, help="write here instead of beside the input")
    ap.add_argument("--in-place", action="store_true", help="overwrite the input file")
    ap.add_argument("--allow-placeholders", action="store_true",
                    help="do not refuse on remaining placeholders (partial-save workflow)")
    args = ap.parse_args(argv)

    if not os.path.isfile(args.file):
        print(RED + "ERROR" + OFF + "  no such file: " + args.file)
        return 1
    if args.out and args.in_place:
        print(RED + "ERROR" + OFF + "  --out and --in-place are mutually exclusive")
        return 1

    original = Path(args.file).read_bytes()
    text = original.decode("utf-8").replace("\r\n", "\n").replace("\r", "\n")

    # Resolve guidance before scanning for placeholders. A malformed block must not
    # consume the next block's closing delimiter and silently remove intervening content.
    stripped, removed, unclosed_line = scan_comments(text)
    if unclosed_line is not None:
        print(RED + "REFUSED" + OFF + "  " + unclosed_comment_message(unclosed_line))
        return 2
    remaining = remaining_placeholders(stripped)
    if remaining and not args.allow_placeholders:
        print(RED + "REFUSED" + OFF + "  " + str(len(remaining))
              + " placeholder(s) still unfilled: " + ", ".join(remaining[:8])
              + ("..." if len(remaining) > 8 else ""))
        print(DIM + "        A document that ships with a placeholder in it looks complete and is not."
              "\n        Fill them, write \"N/A\" plus one line of why, or pass --allow-placeholders"
              "\n        for a partial save (which keeps the guidance comments as resume state)." + OFF)
        return 2

    target = args.file if args.in_place else (args.out or _default_out(args.file))
    if remaining:
        Path(target).write_bytes(original)
        print(GREEN + "OK" + OFF + "  " + os.path.basename(target) + ": partial save, "
              + str(removed) + " guidance comment(s) kept as resume state, " + str(len(remaining))
              + " placeholder(s) remaining, nothing stamped.")
        print(DIM + "      Placeholders still unfilled: " + ", ".join(remaining[:8])
              + ("..." if len(remaining) > 8 else "")
              + ("\n      --filled-by was ignored: the fill stamps are written when the document ships."
                 if args.filled_by else "") + OFF)
        return 0

    # Collapse the blank lines left by stripping block comments.
    stripped = re.sub(r"\n[ \t]*\n[ \t]*\n+", "\n\n", stripped)
    today = datetime.date.today().isoformat()
    m = FRONTMATTER_RE.match(stripped)
    stamped_keys = []
    if m and args.filled_by:
        front = stamp(m.group(2), args.filled_by, args.fill_method, today)
        stripped = m.group(1) + front + m.group(3) + stripped[m.end():]
        stamped_keys = ["filled_by", "fill_method", "fill_date"]
    elif not m and args.filled_by:
        print(RED + "ERROR" + OFF + "  --filled-by given but the file has no YAML frontmatter to stamp")
        return 1

    # Removal can join fragments of a delimiter, and stamping adds user-supplied text.
    # Check the document that will actually be written before touching the destination.
    if "<!--" in stripped:
        _, _, unclosed_line = scan_comments(stripped)
        detail = (f"an unterminated guidance comment at output line {unclosed_line}"
                  if unclosed_line is not None else "a guidance comment")
        print(RED + "REFUSED" + OFF + "  the resulting document would contain " + detail
              + ". Check comment boundaries and --filled-by, then retry.")
        return 2
    added_placeholders = remaining_placeholders(stripped)
    if added_placeholders:
        print(RED + "REFUSED" + OFF + "  --filled-by would leave an unfilled placeholder: "
              + ", ".join(added_placeholders[:8]))
        return 2

    write(target, stripped)

    summary = (str(removed) + " comment(s) removed, " + str(len(remaining))
               + " placeholder(s) remaining")
    if stamped_keys:
        summary += ", stamped " + ", ".join(stamped_keys) + " (" + today + ")"
    print(GREEN + "OK" + OFF + "  " + os.path.basename(target) + ": " + summary + ".")
    return 0


def _default_out(path):
    base, ext = os.path.splitext(path)
    return base + ".stripped" + ext


if __name__ == "__main__":
    sys.exit(main())
