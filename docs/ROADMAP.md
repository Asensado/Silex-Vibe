# Development milestones

The fork is established. The first two milestones are tracked on GitHub: [0.1.0 foundation](https://github.com/Asensado/Silex-Vibe/milestone/1) and [0.2.0 secure platform](https://github.com/Asensado/Silex-Vibe/milestone/2). The [designer/manual-review issue](https://github.com/Asensado/Silex-Vibe/issues/1) remains open. Later milestone definitions below are still local planning records. The complete original long-term scope is in PROJECT-BRIEF.md.

| Milestone | State | Acceptance gates |
| --- | --- | --- |
| 0.1.0 Foundation | Implemented locally; automated and initial browser checks passed, broader acceptance remains | Upstream provenance/license, real canvas, local save/recovery, import/export, responsive shell, automated tests; human editor review and device tests still required |
| 0.2.0 Platform/authentication | Not implemented | Workers/D1 adapter; email challenges/Brevo; Google OAuth; server invite enforcement; private workspace; tenant-isolation regression tests; basic admin authorization |
| 0.3.0 Publishing | Not implemented | Scoped GitHub/Cloudflare connections; encrypted credentials; idempotent deployment jobs; actual provider status; portable output; revoked-token/failure tests |
| 0.4.0 Operations | Not implemented | Administrator console; conservative quotas; sanitized audit events; source offer; backups/restore; mobile hardening |
| 0.5.0 Advanced design | Not implemented | Design tokens, component properties/variants, motion/interaction controls under isolated custom-code architecture |
| 0.6.0 Content | Not implemented | Hosted/advanced CMS and form backend with tenant boundaries and quota-safe generation; basic local collections already implemented |
| 0.7.0 Professional tools | Not implemented | Accessibility/SEO audits, custom domains and publishing improvements |
| 0.8.0 Collaboration | Not implemented | Sharing permissions, concurrent edits, durable versions and rollback |
| 0.9.0 Release preparation | Not implemented | Independent security/stability review, actual browser/device/performance measurements |
| 1.0.0 Stable public release | Not implemented | All core account, editor, publishing and operation gates verified; no known release-blocking data-loss or isolation bugs |

The homepage, shared site layout, and simple local CMS were pulled forward at the user’s request. A future community-template gallery is listed on the homepage as planned; no fake gallery or template-sharing backend is exposed.

## Initial follow-up issues

1. **Complete editor browser/device acceptance.** Test mouse drag/nest/reorder, touch insertion and reordering alternatives, resize, CSS, undo/redo, page switching, symbols, image alt text, JSON/ZIP exports, storage failures and offline recovery. iOS/Android/Safari/Firefox/Edge remain explicit requirements.
2. **Harden imports and isolated rendering.** Extend adversarial browser fixtures, fuzz nested component data and CSS, verify no privileged access, and design a dedicated origin before allowing custom JS. Include CSP/asset/navigation cases.
3. **Cloud backend and ownership schema.** Implement D1 migrations, sessions, invite redemption and optimistic concurrency; prove all cross-tenant operations reject unauthorized access.
4. **Email authentication and quotas.** Reserve send budget before delivery; random hashed single-use codes, expiry, attempt limits, resend cooldowns, anti-enumeration and recovery. Verify actual Brevo plan/account quota.
5. **GitHub CI/source offer.** The fork and initial tracking exist. Manually review the latest change, then push the foundation, enable private vulnerability reporting and secret scanning where available, and confirm hosted CI. Publish source for any network-accessible modified version.
6. **Publishing adapters.** Extract reusable upstream production transformers; implement narrowly scoped integrations, encrypted credentials, idempotent jobs and provider-confirmed completion. Fix #1970 before enabling filesystem publishing.
7. **Benchmark public pages and editing.** Set controlled cold/repeat/mobile Lighthouse runs, memory and interaction traces on stated hardware; establish budgets from evidence. Asset sizes alone are not responsiveness measurements.
8. **Editor completeness.** Add custom breakpoint creation, searchable hierarchy/settings, context menus, true touch drag behavior, image cropping, navigation-link management, template selection previews and accessibility feedback. Current UI does not imply completion of every requested editor feature.
