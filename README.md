# Silex Vibe

A free, open-source visual website builder with a Webflow-inspired workspace, shared layouts, a simple CMS, and portable exports. Maintained by **Asensado**, based on [Silex](https://github.com/silexlabs/Silex) by lexoyo and Silex Labs. **0.1.0-alpha.2 is an early local edition, not the production multi-user platform.**

[Download and release notes](https://github.com/Asensado/Silex-Vibe/releases/tag/v0.1.0-alpha.2).

Silex Vibe keeps the upstream GrapesJS editing engine. No subscriptions, paywalled features, telemetry, AI integrations, or proprietary website runtime are included in the Vibe browser entry point.

## See the workspace

Real captures of the running local edition, using its editable studio project.

![Silex Vibe designer with Navigator, canvas and Style inspector](docs/screenshots/designer.jpg)

| Homepage | Local CMS |
| --- | --- |
| ![Silex Vibe homepage](docs/screenshots/homepage.jpg) | ![CMS collection and entries in the designer](docs/screenshots/cms.jpg) |

Screenshots show the development edition, not a hosted account dashboard. [Capture details](docs/screenshots/README.md).

## Run locally

Use Node.js 24 and pnpm 10.34.4:

```sh
git clone https://github.com/Asensado/Silex-Vibe.git
cd Silex-Vibe
npm install --global pnpm@10.34.4
pnpm install --filter @asensado/silex-vibe --frozen-lockfile
pnpm build
pnpm start
```

Open **http://127.0.0.1:6805** for the homepage, or **http://127.0.0.1:6805/editor** for the workspace. The development server binds to loopback and serves `dist/vibe`; it does not expose the retained Express API. Rebuild and refresh after source edits. Do not use the old Dockerfile as a Vibe production deployment.

## Implemented in the local edition

- A separate responsive homepage with starter-template links, honest release status and a future community-template roadmap.
- Compact designer tool rail, separate Style/Settings inspector tabs, searchable style properties and layers, and self-contained SVG icons.
- Real GrapesJS canvas, inline text editing, nesting, layers, selection, duplication, deletion, undo and redo.
- Tap-to-insert alternative to dragging; ready-made responsive sections and a studio starter.
- Multi-page projects, page titles, responsive viewports down to 320px, styling, classes, Flexbox and Grid controls.
- Guided and advanced controls over the same editable project data.
- Reusable linked components through GrapesJS symbols, including shared site headers and footers on every page.
- A simple local CMS: collections, entries, drafts, bound collection lists and generated static detail pages.
- Local raster image import, alt-text traits, editable project JSON and static website ZIP export.
- IndexedDB autosaving with atomic revision checks, conflict errors and twenty recovery snapshots.
- Resizable/collapsible desktop panels, mobile overlays, light/dark theme and keyboard controls.
- Script-disabled canvas, isolated preview with constrained page navigation, import size/complexity checks and executable-content rejection.

Use **Export editable project** for an independent backup. Browser storage is device-specific and can be cleared or evicted. The ZIP includes an editable project file; keep that file private rather than publishing it alongside public HTML. Remote image URLs stay external dependencies. CMS text fields are plain text. CMS changes create recovery checkpoints and reset canvas undo; use recovery history to restore content. Generated detail content is edited through CMS, while its header/footer remain shared. Draft content remains in editable project backups; do not publish those files. Forms need an external backend to deliver submissions.

## Release boundaries

Account authentication, invitations, Brevo, Google OAuth, hosted dashboards, `/asensado/admin`, D1/R2 storage, provider monitoring, GitHub/Cloudflare connections, and direct publishing are **not implemented**. No provider status is simulated. Custom JavaScript, executable embeds and custom frame headers are rejected in this release; a separate-origin architecture is required before enabling them. Native upstream project files are not yet interchangeable with the versioned Vibe wrapper; do not overwrite originals.

Source is published in [Asensado/Silex-Vibe](https://github.com/Asensado/Silex-Vibe). The repository contains the homepage, designer, local CMS, export tools and CI workflow. No cloud deployment has been performed.

## Verify

```sh
pnpm typecheck
pnpm lint
pnpm test --runInBand
pnpm build
```

See [validation](docs/VALIDATION.md) for actual results and limitations, [development](docs/DEVELOPMENT.md), [architecture](docs/ARCHITECTURE.md), [deployment](docs/DEPLOYMENT.md), [upstream inspection](docs/UPSTREAM-INSPECTION.md), [roadmap](docs/ROADMAP.md), [security](SECURITY.md), and [changelog](CHANGELOG.md). The original brief is preserved in [PROJECT-BRIEF.md](docs/PROJECT-BRIEF.md).

## License and attribution

[GNU AGPL version 3 only](LICENSE). Upstream copyright notices and source remain intact. Changes to Silex Vibe are Copyright © 2026 Asensado. Silex Vibe is a distinct project, not an official Silex release. Modified AGPL software made available over a network must offer users its corresponding source; deployment operators must publish the exact source, build inputs and modifications for their running version. Dependencies retain their own licenses.

Original upstream documentation and contributor credits are preserved in [docs/upstream](docs/upstream), [THANKS.md](THANKS.md), source headers, and upstream history. Upstream server and desktop source are retained for reference and compatibility; their AI tooling is excluded from the Vibe browser build and is not a Vibe feature.
