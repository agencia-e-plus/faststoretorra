---
name: scratch-screenshots
description: 'Use whenever you save a screenshot or any scratch/temporary image to disk during a session — Playwright or Chrome DevTools screenshots, rendered diagrams, visual-diff captures, or any throwaway image. Ensures every such file goes to the gitignored .playwright-mcp/screenshots/ folder, never the repo root or any tracked path, so scratch images are never committed. Load it BEFORE passing a filename/path to any screenshot tool.'
---

# Scratch screenshots — never litter the repo

Screenshots and other throwaway images are **scratch artifacts, not source**. They must
never land in a tracked location — especially the repo root — where they get committed as
noise. This is not hypothetical: `btn-preview.png`, `cart.png`, and `step.png` once ended up
at the repo root because a screenshot tool was given a bare filename. This skill prevents a
repeat.

## The rule

**Always write scratch images to `.playwright-mcp/screenshots/` — a gitignored folder.**

Never pass a **bare filename** (it resolves to the current working directory = the repo
root) and never target a tracked path (`public/`, `src/`, `store-theme/`, …).

- ✅ `.playwright-mcp/screenshots/buybox-desktop.png`
- ✅ `/Users/.../<repo>/.playwright-mcp/screenshots/checkout-cta.png` (absolute — most deterministic)
- ❌ `btn-preview.png` → lands at the repo root, gets committed
- ❌ `store-theme/preview.png` → tracked path

## Per-tool

- **Playwright MCP** `browser_take_screenshot`: pass
  `filename: ".playwright-mcp/screenshots/<name>.png"`. (Its accessibility/console/network
  dumps already auto-save under `.playwright-mcp/` — only explicit screenshots need this.)
- **Chrome DevTools MCP** `take_screenshot`, or any tool that writes an image file: give it a
  path under `.playwright-mcp/screenshots/`.
- **Reading a shot back** with `Read`: use the exact `.playwright-mcp/screenshots/<name>.png`
  path you saved to.
- **Pure throwaway you don't need near the code**: the session **scratchpad** directory
  (named in the system prompt) is outside the repo entirely and is also fine — nothing there
  can ever be committed.

## Why it's safe (two layers)

1. `.playwright-mcp/` is in `.gitignore`, so everything under it — including `screenshots/`
   — is never committed.
2. A backstop in `.gitignore` ignores **any** image at the repo root (`/*.png`, `/*.jpg`,
   `/*.jpeg`, `/*.gif`, `/*.webp`). The leading slash anchors to the root, so committed
   images in `public/`, `src/`, `store-theme/`, etc. are untouched — only a stray root-level
   save is caught.

## Cleaning up stray images

If you find scratch images already sitting in a tracked spot, **do not `rm` them** (repo
policy forbids deletes). **Move** them into the scratch folder instead:

```bash
mv <stray-image> .playwright-mcp/screenshots/
```

…or ask the user to remove them. If one was already committed, remove it with a reviewed
`git rm` in a commit the user approves.
