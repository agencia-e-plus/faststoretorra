#!/usr/bin/env python3
"""Register cms/faststore/schema.json in the CP Schema Registry.

Drives `vtex content upload-schema` past its inquirer prompts (which redraw
character-by-character; plain `expect` / piped input takes the default). Uploads as
{account}.{cpProject}@<next-minor>, where {cpProject} is resolved from
discovery.config.js `contentSource.project`. See the CMS content-push skill.

Prompt order: store-ID -> <cpProject> (NEVER the CLI's `faststore` default,
overridable via argv[1]) -> version -> Enter (accept the minor bump) -> confirm
upload -> `y\\r` -> delete local file? -> `n\\r` (keep the repo copy).

The schema registry is GLOBAL (not branch-scoped) — this affects every branch's
Admin, including `main`. Keep custom section schemas backward-compatible.

*** GOLDEN RULE #13 ***: this is a live CMS write. Run ONLY after an explicit user
"yes" and a `vtex whoami` account check (must match discovery.config.js `api.storeId`).
Never auto-run.

Run from the repo root. Prerequisites: `vtex login`, pexpect.

    python3 <path>/upload-schema.py            # store-ID = discovery contentSource.project
    python3 <path>/upload-schema.py <storeId>  # override
"""
import os
import re
import sys
import time

import pexpect

# Operate on whatever repo we're invoked from (keeps this script portable/agnostic).
REPO = os.getcwd()


def cp_project():
    """Resolve the CP store/project from discovery.config.js contentSource.project."""
    try:
        with open(os.path.join(REPO, "discovery.config.js")) as fh:
            src = fh.read()
    except OSError:
        return None
    m = re.search(
        r"contentSource\s*:\s*\{[^}]*project\s*:\s*['\"]([^'\"]+)['\"]", src, re.S
    )
    return m.group(1) if m else None


STORE_ID = sys.argv[1] if len(sys.argv) > 1 else cp_project()
if not STORE_ID:
    sys.exit(
        "Could not resolve the CP project. Pass it as argv[1] or set "
        "contentSource.project in discovery.config.js."
    )

child = pexpect.spawn(
    "vtex content upload-schema cms/faststore/schema.json",
    cwd=REPO,
    timeout=180,
    encoding="utf-8",
)
child.logfile = sys.stdout

child.expect(r"store ID you want to associate")
time.sleep(0.8)
child.send(STORE_ID + "\r")

child.expect(r"version to publish")
time.sleep(0.8)
child.send("\r")  # accept the suggested minor bump

child.expect(r"Are you sure you want to upload")
time.sleep(0.8)
child.send("y\r")

child.expect(r"[Dd]elete it")
time.sleep(0.8)
child.send("n\r")  # keep the local repo copy

child.expect(pexpect.EOF)
print("\n[upload-schema] done")
