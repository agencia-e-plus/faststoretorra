"""Remove the dead `slug` field from each block's top-level `seo` object.

Routing and the SEO slug handed to FastStore are both derived from `path`
(see `slugFor`/`settingsFor` in deco-cms-adapter.ts), so a stored `seo.slug`
is redundant and can only drift from the real route. Remove it.

Textual removal: deletes only the `seo.slug` line, preserving every other
byte (indentation, inline arrays, key order). Validates each result via
json.loads == original minus seo.slug.
"""

import glob
import json
import sys


def one_unit_indent(lines):
    for l in lines:
        stripped = l.lstrip("\t ")
        if stripped and stripped != l:
            return l[: len(l) - len(stripped)]
    return "\t"


def top_key_span(lines, indent, key):
    """[start, end] line range of a top-level key+value, or None."""
    target = f'{indent}"{key}"'
    start = next((i for i, l in enumerate(lines) if l == target or l.startswith(target + ":") or l.startswith(target + " ")), None)
    if start is None:
        return None
    depth, started = 0, False
    for j in range(start, len(lines)):
        for ch in lines[j]:
            if ch in "{[":
                depth += 1
                started = True
            elif ch in "}]":
                depth -= 1
        if started and depth == 0:
            return start, j
        if not started and j == start:
            return start, j
    return start, start


def strip_seo_slug(text):
    lines = text.split("\n")
    unit = one_unit_indent(lines)
    span = top_key_span(lines, unit, "seo")
    if span is None:
        return text
    start, end = span
    inner = unit * 2
    slug_line = f'{inner}"slug"'
    idx = next(
        (i for i in range(start, end + 1) if lines[i] == slug_line or lines[i].startswith(slug_line + ":") or lines[i].startswith(slug_line + " ")),
        None,
    )
    if idx is None:
        return text
    slug_had_comma = lines[idx].rstrip().endswith(",")
    del lines[idx]
    # If slug was the LAST property of `seo` (no trailing comma), the new last
    # property now carries a dangling comma that must be removed.
    if not slug_had_comma:
        prev = idx - 1
        while prev >= 0 and lines[prev].strip() == "":
            prev -= 1
        if prev >= 0 and lines[prev].rstrip().endswith(","):
            lines[prev] = lines[prev].rstrip()[:-1]
    return "\n".join(lines)


def main():
    changed = 0
    for p in sorted(glob.glob(".deco/blocks/pages-*.json")):
        orig = open(p, encoding="utf-8").read()
        data = json.loads(orig)
        seo = data.get("seo")
        if not isinstance(seo, dict) or "slug" not in seo:
            continue
        expected = {**data, "seo": {k: v for k, v in seo.items() if k != "slug"}}
        out = strip_seo_slug(orig)
        got = json.loads(out)
        if got != expected:
            print(f"MISMATCH {p}", file=sys.stderr)
            sys.exit(1)
        open(p, "w", encoding="utf-8").write(out)
        changed += 1
    print(f"removed seo.slug from {changed} blocks")


if __name__ == "__main__":
    main()
