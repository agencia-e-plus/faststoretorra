"""Strip __cms and __settings from landingPage page blocks (keep FastStore system pages).

Textual removal: deletes only the two top-level key spans, preserving every other
byte (indentation, inline arrays, key order). Validates each result via json.loads.
"""

import glob
import json
import sys

REMOVE_KEYS = ("__cms", "__settings")


def one_unit_indent(lines):
    for l in lines:
        stripped = l.lstrip("\t ")
        if stripped and stripped != l:
            return l[: len(l) - len(stripped)]
    return "\t"


def key_line_indices(lines, indent, key):
    target = f'{indent}"{key}"'
    return [i for i, l in enumerate(lines) if l == target or l.startswith(target + ":") or l.startswith(target + " ")]


def value_span_end(lines, start):
    """Return last line index of the key+value starting at `start`."""
    depth = 0
    started = False
    for j in range(start, len(lines)):
        for ch in lines[j]:
            if ch in "{[":
                depth += 1
                started = True
            elif ch in "}]":
                depth -= 1
        if started and depth == 0:
            return j
        # scalar value on the same line (no braces/brackets), e.g. "key": "value"
        if not started and j == start:
            return j
    return start


def strip_keys(text):
    lines = text.split("\n")
    indent = one_unit_indent(lines)
    to_delete = set()
    for key in REMOVE_KEYS:
        for idx in key_line_indices(lines, indent, key):
            end = value_span_end(lines, idx)
            for k in range(idx, end + 1):
                to_delete.add(k)
    kept = [l for i, l in enumerate(lines) if i not in to_delete]
    # Fix a dangling trailing comma if the removed key(s) were last.
    close_idx = max(i for i, l in enumerate(kept) if l.strip() == "}")
    prev = close_idx - 1
    while prev >= 0 and kept[prev].strip() == "":
        prev -= 1
    if prev >= 0 and kept[prev].rstrip().endswith(","):
        kept[prev] = kept[prev].rstrip()[:-1]
    return "\n".join(kept)


def main():
    paths = sorted(glob.glob(".deco/blocks/pages-*.json"))
    changed = 0
    for p in paths:
        orig = open(p, encoding="utf-8").read()
        data = json.loads(orig)
        cms = data.get("__cms") or {}
        if cms.get("contentType") != "landingPage":
            continue  # keep FastStore system pages untouched
        if "__cms" not in data and "__settings" not in data:
            continue
        expected = {k: v for k, v in data.items() if k not in REMOVE_KEYS}
        out = strip_keys(orig)
        got = json.loads(out)  # raises if we produced invalid JSON
        if got != expected:
            print(f"MISMATCH {p}", file=sys.stderr)
            sys.exit(1)
        open(p, "w", encoding="utf-8").write(out)
        changed += 1
    print(f"stripped {changed} landingPage blocks")


if __name__ == "__main__":
    main()
