# Hugging Face — Download Repo as ZIP

A minimal MV3 Chrome extension that injects a “Download as ZIP” action into Hugging Face model repository pages, fetches files for the current branch, zips them client‑side via JSZip, and triggers a download.

## Install & Setup

1. Requirements: Node.js >= 14
2. Install deps: `npm install`
3. Add JSZip vendor file:
   - `cp node_modules/jszip/dist/jszip.min.js public/libs/jszip.min.js`

## Develop

This project does not use a background dev server. Build and reload:

1. Build: `npm run build`
2. In Chrome: open `chrome://extensions` → enable Developer mode → Load unpacked → select the `build/` folder (or click “Reload” if already loaded).

## Build

- Production build: `npm run build`
- Optional ZIP packaging: `npm run zip` (creates a distributable archive via `src/zip.js`).

## How It Works

- Content script watches for the 3‑dots menu on pages like `https://huggingface.co/<owner>/<repo>` or `/tree/<branch>` and appends “Download as ZIP”.
- On click, it injects `jszip.min.js`, then runs the in‑page logic to list files via the public API and download each file through `.../resolve/<branch>/<path>`, zipping in the browser.

## Project Layout (Relevant)

- `src/contentScript/zipper.content.js`: menu integration and lazy loader.
- `src/contentScript/injector.js`: progress overlay + controller.
- `src/contentScript/zippy.js`: file listing, fetching, and ZIP creation.
- `public/libs/jszip.min.js`: vendor (you provide the real JSZip file).

## Notes & Limits

- Targets public model repos. Dataset/Space support can be added.
- Large repos may be memory‑heavy in the browser; downloads are sequential by default.
