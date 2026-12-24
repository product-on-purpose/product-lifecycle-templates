"""Source syntax shared by the fill stripper and validator."""

import re


PLACEHOLDER_RE = re.compile(r"\{\{([A-Za-z0-9_]+)\}\}")
# A second opener cannot supply the first opener's closing delimiter. Match a bare
# opener separately so a later, well-formed block can still be identified.
COMMENT_RE = re.compile(r"<!--(?:(?!<!--).)*?(-->)|<!--", re.S)


def scan_comments(text):
    """Return text without closed comments, their count, and the first unclosed opener's line."""
    closed = 0
    unclosed_line = None

    def remove_closed(match):
        nonlocal closed, unclosed_line
        if match.group(1):
            closed += 1
            return ""
        if unclosed_line is None:
            unclosed_line = text.count("\n", 0, match.start()) + 1
        return match.group()

    return COMMENT_RE.sub(remove_closed, text), closed, unclosed_line


def remaining_placeholders(text):
    """Find unfilled names in source after closed guidance comments are removed."""
    return sorted(set(PLACEHOLDER_RE.findall(text)))


def unclosed_comment_message(line):
    return (f"unterminated guidance comment at line {line}. "
            "Close it with --> or remove the unfinished comment, then retry.")
