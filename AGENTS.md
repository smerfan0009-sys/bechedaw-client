<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


- **Notifications:** Use `toast` from `@/lib/toast` (or `@/components/shared/Toast`) for user feedback; never use `alert()`/`window.confirm()` or duplicate inline error banners for the same failure. Keep toast calls at the call site or in `src/lib/api.ts`, never both.

---

Repo-wide guidance (commands, package boundaries, server API shapes, stale-doc warnings) lives in [`../AGENTS.md`](../AGENTS.md) — read it before working across packages.
