<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## shadcn primitives

Do not edit, format, or run codemods on shadcn primitives in `components/ui/`. To change one, pull the latest version from the official shadcn registry with the shadcn CLI and replace the local copy. Put project-specific styling and behavior in composed components outside `components/ui/`.

## Registry and documentation

The site’s agent guide is at `/docs/agents`. Read `/llms.txt` for the page index or append `.md` to a docs URL. Use `?library=radix` or `?library=react-aria` to switch from Base UI.

Edit the page catalog in `lib/catalog.ts`, articles in `components/docs`, and runnable examples in `registry/examples`. HTML and Markdown share this content. The renderer in `lib/markdown.ts` handles interactive examples and prop tables. `pnpm test` checks all three libraries. `pnpm registry:build` regenerates the manifest, payloads, and previews from `registry/`.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
