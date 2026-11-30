# Architecture

## Decision 001: retain the editor engine; stage the platform migration

Silex V3 at b159d24303b64923157ec77eaf68122a29e4ed46 is a TypeScript/pnpm monorepo. `editor/` uses GrapesJS and first-party plugins; `server/` uses Express, filesystem APIs, cookie sessions and connectors; `common/` contains shared types; `grapesjs-plugins/` contains plugin source; `desktop/` and `server-rust/` support Tauri/Rust. The `silex-dashboard` submodule is a separate upstream web dashboard. Existing styles, pages, components, CMS, publishing transformers and connectors are valuable assets, not a reason to rewrite the engine.

A conventional Express/filesystem server is not a Cloudflare Worker. 0.1.0 therefore builds a separate static entry point at `editor/vibe/index.ts`, sharing GrapesJS plus Silex's blocks, body selector remapping, semantic traits and CSS properties. It does not import the legacy editor bootstrap, login/session code, AI-capabilities plugin or desktop MCP.

The legacy source remains available for comparison and later adaptation. Only the Vibe build is the supported default. No framework migration was needed.

## Local data flow

```text
Editor interaction → GrapesJS component/CSS/page model
  → update event → one-second debounce → validated project snapshot
  → IndexedDB read/write transaction
      compare expected revision
      write current project + immutable recovery revision
      prune revisions older than last twenty
  → show saved status only after transaction completion
```

`ProjectStore.save` checks the revision inside the same IndexedDB transaction as the write. Concurrent tabs cannot both accept the same revision. A conflict stops the overwrite and asks the user to export and reopen. Save promises are serialized. An edit made during a save remains dirty and is saved subsequently. Before project switching and on visibility changes the app attempts a save; navigation with unsaved work prompts the browser. Transactions protect against partial database writes; independent exports protect against browser eviction/device loss. Local history is bounded and shares the same storage failure domain.

The version-1 export envelope is `{format: "silex-vibe", version: 1, name, data}`. `data` is GrapesJS project data, including pages, CSS, assets and symbols. Imports create new projects, retaining existing ones. Unknown versions are rejected without mutation. No unsupported schema is silently migrated. The earliest local development template with raw CSS text is parsed by GrapesJS on opening; future migrations require explicit versioning and fixtures.

HTML export and preview both use `getHtml({component})` and `getCss({component})` for the page's main component. ZIP export extracts embedded raster images, preserves editable JSON separately, and exports the first page as `index.html`. Remote media remains remote. Links to additional pages use the filenames shown in Pages. This edition does not automatically rewrite arbitrary links. Forms require a portable backend.

## Decision 002: progressive disclosure over incompatible modes

Guided and advanced controls edit exactly the same GrapesJS project. Advanced control disclosure changes UI visibility, not model serialization. Switching modes must not strip styles, component links or page data. Guided mode currently focuses on a simpler set of controls; it is not yet a separate guided onboarding wizard.

## Decision 003: scripts stay disabled in 0.1.0

The editing frame needs parent DOM access for WYSIWYG manipulation. It is sandboxed with `allow-same-origin` and **without** `allow-scripts`; the frame document also denies scripts through CSP. Structural project validation and DOMPurify reject executable HTML, dangerous URL/attribute forms and custom component scripts before model loading. The built-in parser rejects unsafe attributes. Preview has an opaque origin, no same-origin permission, and a CSP permitting only the fixed first-party navigation script. Its constrained message bridge checks source window, null origin, a current per-preview token, exact event type and an active-project page allowlist. It cannot invoke arbitrary editor commands. User-authored scripts remain rejected.

Never add `allow-scripts` to the same-origin editor frame. Full custom JavaScript requires a separate preview hostname without platform cookies, a constrained `postMessage` protocol with origin/source checks, and browser security tests. No security guarantee is inferred from a hidden URL or a client-side permission check.

## Planned hosted architecture (not implemented)

- Static editor/dashboard assets on Cloudflare Pages; lazy-load the editor outside public/authentication pages.
- Workers use Web Crypto and Fetch APIs; do not run the Express app unchanged.
- D1 stores users, hashed expiring challenges, hashed session tokens, invitation redemptions, project ownership/revisions, encrypted integration references and sanitized audit events. Every lookup/mutation scopes the record to the authenticated owner server-side.
- A separate auth service boundary implements Brevo passcodes, cooldowns and rate limits. Registration mode and invitation approval checks apply to every identity provider, including Google OAuth. Registration disablement and sign-in maintenance are separate flags.
- Sensitive administrator routes at `/asensado/admin` require server-side role checks and fresh step-up verification. The path is not a security control.
- Provider tokens use authenticated encryption, a versioned Worker secret key and documented rotation. OAuth publishing connections never become Silex Vibe login identities.
- D1 project metadata is separate from generated deployment files. Large project/assets storage needs an evaluated, approved solution; D1's row limit is not a large-file store. R2 has potential overage charges and is not activated.
- Resource counters use actual provider reset periods, conservative application-side estimates, warning at 50%, operational ceiling at 80%, and prioritize saving/recovery/authentication over nonessential operations.
- Publishing should use users' hosting accounts. Durable idempotent job records prevent duplicate deployments; status remains pending until the provider confirms completion. Heavy transformations belong in browser/Actions rather than a 10 ms Worker free CPU budget.

Each proposed boundary requires authentication, tenant isolation, abuse, outage and credential-revocation tests before the hosted beta can open.

## Decision 004: homepage, local content collections and shared layouts

The public homepage is a separate webpack entry; it does not import GrapesJS. `/editor` serves the editing shell. The homepage offers actual starter entry points and describes the future community-template gallery as planned, without a nonworking gallery control.

`shared-layout.ts` turns the first page's existing navigation/header and footer into GrapesJS symbols, or supplies simple defaults. Each regular and CMS detail page gets one linked instance. New pages receive the same symbols. Shared root instances are protected from accidental deletion/movement; their contents and styling remain editable. Existing unrelated page-specific layouts are not silently erased during import.

The simple CMS is browser-local, not a hosted database. `vibeCms: {version: 1, collections}` is attached through GrapesJS's official `project:get`/`project:load` hooks, so editable backups and recovery history include content as well as design. Fixed fields are title, slug, summary, plain-text body, optional image and inclusion/draft state. Up to twenty collections, 200 entries total and 100 total generated/manual pages are supported, subject to the 8 MiB project limit.

Published/included entries generate explicit static pages with IDs combining a validated collection prefix and URL slug. Collisions and unsafe image URLs are rejected before mutations. Collection-list components carry `vibeCollectionId` bindings; content changes regenerate their children. Every generated value is escaped as text; the CMS does not interpret user HTML. Drafts do not generate website pages/list cards but remain in editable backups. ZIP users must keep the editable project file private.

Generated text and collection-list children are locked against direct canvas edits so regeneration cannot silently erase hand-edited copy. Detail-page content is edited through CMS; the shared site header/footer remain editable. CMS operations checkpoint the current project, validate before mutation, keep a rollback snapshot, regenerate within an undo pause, and save a new revision. Canvas undo starts fresh after a CMS operation; full-project recovery history restores both content and design. This is documented in the CMS controls rather than pretending metadata changes participate in canvas undo.

No CMS endpoint, hosted collaboration, form submission backend, arbitrary custom field schema, scheduled publication, relational collections or remote CMS account has been fabricated. Those require subsequent platform work.

CMS detail updates replace only the marked managed body and preserve additional hand-authored sections. Changing a slug reuses the same entry-linked page model while updating its ID/filename. Shared footers are kept at the end of each page. Regression coverage and a browser check verify that a designed section survives subsequent content updates.
