# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HuntFramework is a static threat hunting resource navigator — an interactive D3.js collapsible tree of 190+ cybersecurity resources organized in 53 categories. No build system, no package manager, no dependencies to install.

## Running Locally

```bash
python -m http.server 8000
# Then open http://localhost:8000
```

No build step. Files are served as-is. The only external dependencies are loaded via CDN at runtime (Hack font via jsDelivr, D3.js is bundled locally).

## Deployment

Push to `main` → GitHub Actions (`.github/workflows/deploy.yml`) automatically deploys to GitHub Pages.

## Architecture

This is a pure static web app:

- **`index.html`** — Entry point. Mounts the D3 SVG in `#body`.
- **`js/hunt.js`** — All application logic: D3 v3 collapsible tree, theme toggle (`goHack()`), node click handlers, dynamic SVG height (base 800px + 42px per visible node).
- **`css/hunt.css`** — Styling with CSS custom properties for theming. Two active themes: dark (default, `#111318` bg, `#4ecdc4` teal accent) and light. Matrix theme exists in CSS but is commented out of the toggle cycle.
- **`data/hunt.json`** — The entire resource database (1872 lines). All content changes happen here.
- **`js/d3.v3.min.js`** — D3 v3 library, bundled locally (124 KB, do not modify).

## Data Structure (`hunt.json`)

The tree has two node types:

```json
{ "name": "Category", "type": "folder", "children": [...] }
{ "name": "Tool Name (T)", "type": "url", "url": "https://...", "description": "One-line description" }
```

Root → 11 top-level folders → subcategories → URL resources. Adding a resource means editing `hunt.json` only.

## Theme System

Themes are controlled by toggling the `light-Mode` class on `<body>`. CSS variables (defined on `:root` and overridden under `body.light-Mode`) handle all color changes. The toggle button uses sun/moon SVG icons and calls `goHack()` in `hunt.js`.

## D3 Tree Behavior

- On load: root node is expanded, all children collapsed (`toggle()` moves `children` → `_children` to hide).
- Node click: toggles `children` ↔ `_children` then calls `update(d)`.
- URL nodes render as `<a>` with `target="_blank"`; folder nodes have no `href`.
- Transition duration: 1250ms. Height recalculates on each update.
- Left margin is 220px to accommodate long category names; horizontal spacing is 230px per depth level.

## Language

All UI text, documentation, and code comments are in Spanish (es-ES). Keep this consistent.
