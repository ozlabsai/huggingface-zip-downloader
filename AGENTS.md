# Repository Guidelines

## Project Structure & Module Organization
- `src/manifest.js`: Generates the MV3 manifest via Vite/CRX.
- `src/background/`: Background service worker code.
- `src/contentScript/`: Scripts injected into Hugging Face pages.
- `src/popup/`, `src/options/`, `src/newtab/`, `src/sidepanel/`, `src/devtools/`: UI entry points, each with `index.js` and optional `index.css`.
- `src/assets/`: Images/icons (e.g., `logo.png`).
- Root HTML files (`popup.html`, `options.html`, etc.) support local dev/preview.
- Build output: `build/` (created by Vite). Static assets may also live in `public/`.

## Build, Test, and Development Commands
- `npm run dev`: Start Vite + CRX dev. Then load the `build/` folder in Chrome (Developer Mode → Load unpacked) or visit `http://localhost:3000/popup.html` for UI pages.
- `npm run build`: Production build to `build/`.
- `npm run preview`: Serve the production build locally.
- `npm run fmt`: Format codebase with Prettier.
- `npm run zip`: Build and package the extension (`src/zip.js`).

## Coding Style & Naming Conventions
- Indentation: 2 spaces; LF line endings; UTF‑8 (see `.editorconfig`).
- Prettier: single quotes, no semicolons, trailing commas, print width 100.
- Modules: ES Modules (`type: module`). Keep folder entry points as `index.js`/`index.css`.
- Naming: prefer kebab-case for files and descriptive folder names; keep consistency with existing directories.

## Testing Guidelines
- Frameworks: none yet. Prioritize small, pure functions and manual verification in Chrome.
- Manual test: `npm run dev`, load unpacked `build/`, exercise flows on Hugging Face pages, check console for errors.
- Preview test: `npm run build && npm run preview` to validate production bundle behavior.
- Add unit tests when logic grows (e.g., utility functions) and target high-value paths first.

## Commit & Pull Request Guidelines
- Commits: follow Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`). Keep messages imperative and scoped.
- PRs: include purpose, linked issues, before/after screenshots or GIFs for UI, test instructions, and any permission/manifest changes. Ensure `npm run fmt` passes.

## Security & Configuration Tips
- Permissions: minimize in `src/manifest.js` (`permissions`, `host_permissions`).
- Secrets: do not embed secrets or tokens; use runtime prompts if needed.
- CSP: avoid `eval`/unsafe patterns; prefer local scripts and trusted domains.
- Releases: bump `version` in `package.json` and manifest, then `npm run zip` for submission.
