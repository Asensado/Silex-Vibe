# Security policy

Silex Vibe 0.1.0 is a local development foundation. It has not received an independent security audit and is not ready to host private multi-tenant accounts.

## Reporting a vulnerability

Do not post credentials, private project contents, or exploit details in public issues. Once the Asensado/Silex-Vibe fork exists, enable GitHub private vulnerability reporting under repository Settings → Security before accepting hosted beta users. Until a private reporting channel is configured, do not send sensitive reports to an unverified address. Reports about unmodified upstream code should use the upstream project's reporting procedure.

## Current boundaries

- The Vibe build serves static files; it does not enable the retained legacy Express server, filesystem connectors, desktop MCP, AI-capabilities plugins or server-side publishing jobs.
- IndexedDB data is scoped to the browser origin, not to different users sharing the same browser profile. It is not encrypted account storage. Use distinct OS/browser profiles for private local work.
- Imported projects are untrusted: limit size, depth, page count and property count; reject prototype keys, executable elements/attributes/URLs, component scripts and custom frame headers. DOMPurify complements structural validation.
- Canvas frames use `sandbox="allow-same-origin"` without `allow-scripts`, and a script-denying CSP. The parent needs DOM access for GrapesJS; adding `allow-scripts` would defeat this boundary. Preview uses an opaque-origin sandbox without same-origin access. Its CSP permits only the fixed first-party preview-navigation script; it does not permit user scripts. The parent accepts navigation messages only from that frame, with the current random token, and only to filenames in the active project.
- Canvas custom code execution is disabled. A dedicated preview origin, authenticated communication design and adversarial browser tests are mandatory before supporting user scripts.
- Public export has no application cookies, tokens or runtime. Local images are embedded or included in the ZIP. External media requests disclose the visitor's IP to the chosen host; no third-party assets are requested by the starter template.
- Local server binds to 127.0.0.1, rejects unsupported methods, confines static paths and sends defensive headers. It is a development server.

## Data protection and incident response

Export independent JSON backups regularly. Keep backups outside the browser profile and protect them as private website source. Browser eviction, device failure, deletion and storage denial can lose local data. Save failures remain visible; unsaved navigation is guarded. Twenty local revisions are recovery history, not an independent backup. Conflicting tabs must export edits and reopen the newest project rather than overwrite it.

If a hosted credential is exposed in future: disable affected integration, revoke provider tokens and app sessions, rotate keys through provider secret storage, review sanitized audit events, assess scope, notify affected users, and record corrective actions. Do not log request bodies, passcodes, provider tokens or full errors containing credentials.

## Before a hosted beta

Implement and verify tenant ownership checks, invite enforcement across every identity provider, single-use expiring passcodes with attempts/cooldowns, CSRF and origin checks, secure session rotation/revocation, administrator step-up authentication, server quotas, encrypted provider credentials with key rotation, account deletion, tested backups, and sanitized operational logs. Do not deploy the retained filesystem connector as shared hosting: it is not a tenant authorization boundary.
