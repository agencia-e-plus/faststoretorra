#!/usr/bin/env python3
"""Regenerate cms/faststore/schema.json from cms/faststore/components/*.jsonc.

STEP 1 of 3 in the SCHEMA flow (this skill's scripts/, run from the repo root):
    1. gen-schema.py                 ← this file  (generate, local/safe)
    2. flatten-custom-components.mjs  (MANDATORY every regenerate; must print "SAFE TO UPLOAD")
    3. upload-schema.py               (live CMS write — golden-rule-#13 gate)
Schema = the editable FIELD DEFINITIONS the CP Admin form shows. It is separate from
CONTENT (the rendered props), which is pushed by cp-push-content.mjs. Schema is
branch-GLOBAL; content is branch-scoped. Run this whenever a cms_component__*.jsonc
or a content-type allow-list changes.

Drives `vtex content generate-schema` past its inquirer confirms, which redraw
character-by-character (plain `expect` / piped `y` silently take the default No).
See the faststore-cms-content-push-v4 skill (schema-registration section).

generate-schema asks TWO (y/N) confirms — override component defs AND content-type
defs. BOTH must be answered `y\\r`; missing the 2nd → "Sync operation cancelled by
user" and nothing is written. Always uses the `-l` core base (without it native
components are dropped).

Prerequisites: `vtex login`, pexpect (`pip3 install pexpect`).
Local + idempotent — writes only cms/faststore/schema.json, no network upload.
Run from the repo root.

    python3 <path>/gen-schema.py

After this, verify the real upload gate (0 wrapper-shaped components) with:
    node -e "const c=require('./cms/faststore/schema.json').components;const w=Object.keys(c).filter(k=>c[k].schema);console.log(w.length?('X '+w.length+' un-flattened'):'OK flattened (safe)')"
(If the flatten script reports every custom component as un-flattened right after a
generate, re-run it — generate-schema re-wraps components on each run; see the skill.)
"""
import os
import sys
import time

import pexpect

# Operate on whatever repo we're invoked from (keeps this script portable/agnostic).
REPO = os.getcwd()

# `--full` is MANDATORY on recent VTEX CLIs (>= 4.3.x): without it the CLI emits a
# small DELTA schema (only overridden/native components) into `.faststore/…` and never
# writes the complete repo schema — every custom component silently goes missing and the
# `-o` repo path is left untouched. `--full` generates the complete self-contained schema
# with all custom components and honours `-o`.
cmd = (
    "vtex content generate-schema --full "
    "-l node_modules/@faststore/core/cms/faststore/schema.json "
    "-o cms/faststore/schema.json"
)

child = pexpect.spawn(cmd, cwd=REPO, timeout=300, encoding="utf-8")
child.logfile = sys.stdout

# The CLI may first ask "Do you want to use the previous login details? (Y/n)"
# (a login-reuse prompt), then the TWO "(y/N)" confirms (components, then
# content-types). Answer "y" to whichever appears. CRITICAL: wait for real EOF —
# do NOT stop on "created successfully". That line prints BEFORE the file write
# ("…saved at…"); breaking there kills the CLI before it writes the schema.
while True:
    i = child.expect([r"previous login details", r"\(y/N\)", pexpect.EOF], timeout=240)
    if i == 2:  # EOF = fully done, file flushed to disk
        break
    time.sleep(0.6)
    child.send("y\r")
    # Advance past the inquirer redraw so the same prompt isn't re-matched/double-sent.
    try:
        child.expect([r"Yes", r"\(y/N\)", r"saved at", pexpect.EOF], timeout=90)
    except pexpect.TIMEOUT:
        pass

child.wait()
print("\n[gen-schema] done")
