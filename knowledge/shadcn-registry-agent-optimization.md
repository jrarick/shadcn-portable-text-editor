# Optimizing a Custom shadcn Component Registry for Agent Use

Research brief — Sept 2026. Sources: official shadcn/ui docs (MCP, skills, dynamic search, registry health, registry-item schema), CLI 3.0/4.0 changelogs, OpenStatus engineering writeup, community guides.

## TL;DR
The shadcn ecosystem is now agent-first: the CLI ships an MCP server, a `shadcn` skill, dynamic server-side search, custom error messages designed for LLMs, and a Registry Health scorer. Optimizing for agents is mostly about (1) making the catalog machine-discoverable and cheap to browse, (2) writing descriptions/docs that an LLM can act on, (3) eliminating install-time ambiguity (deps, targets, versions), and (4) shipping structured context that agents load without being asked.

---

## 1. Make the registry agent-discoverable

### MCP: the primary surface
- The official `shadcn` MCP server (CLI 3.0+, Aug 2025) works with **any** conforming registry with zero config — agents browse, search, and install from yours if it follows the schema. No need to write your own MCP server.
- Users add it with `npx shadcn mcp --client claude` etc.; registries are configured in `components.json` (`registries` field, `@namespace/name` addressing).
- Practical implication: an agent in a user's project only "sees" your registry if it's configured in `components.json`. For public reach, get listed in the shadcn Registry Directory (it's monitored — see §5).

### llms.txt + a docs surface
- shadcn/ui itself publishes `llms.txt`; a docs page per component is how `shadcn docs` resolves documentation. Mirror this: publish an `llms.txt` (and optionally `llms-full.txt`) at your registry homepage, and keep a plain-markdown docs page per item so both agents and the CLI can pull guidance on demand.

### The shadcn skill pattern
- shadcn ships an installable skill that runs `shadcn info --json` to inject project context (framework, Tailwind version, aliases, installed components, icon library) before generating code. For a private/company registry, consider shipping your own skill (skills.sh format) that documents your tokens, composition rules, and "which component to pick" decision tree — this is the single highest-leverage agent optimization beyond the registry itself.

---

## 2. Write catalog metadata for LLMs, not humans

The official registry docs explicitly say: *"It is recommended to add a proper name and description to your registry item. This helps LLMs understand the component and its purpose."*

Per item, fill everything an agent triages on:
- `name`, `title`, **`description`** — make the description semantic ("Add a login form…" queries succeed when descriptions say what a component *is for*, not just what it is). Write them as search intents.
- **`categories`** — free keyword tags improve `shadcn search` and MCP search recall (`["data-visualization", "dashboard", "metrics"]`).
- `type` — correct `registry:*` type (`ui`, `component`, `block`, `hook`, `lib`, `base`, `font`...). CLI v4 added `registry:base` (whole design-system config incl. tokens/cssVars) and `registry:font` — use these instead of ad-hoc theme items so agents can install your design system declaratively.
- `docs` field on the item — shown at install time by the CLI and surfaced to agents. Put "use this when / don't use when / required env vars / composition examples" here. This is the official channel for agent-facing instructions.
- `meta` field — arbitrary JSON for extra structured hints.

---

## 3. Eliminate install-time ambiguity

Agents fail on guesswork. Make the resolved payload fully deterministic:

- **`registryDependencies` complete and exact** — list every shadcn item (`button`, `card`) and cross-registry items (`@acme/input-form`, `acme/ui/button`). Agents that resolve a tree with holes will fabricate components.
- **Pin versions** — for GitHub registries prefer a tag or full 40-char commit SHA (`acme/ui/button#v1.2.0`); full SHA is the most reproducible. Pin npm `dependencies`/`devDependencies` versions too.
- **Env vars declared in `envVars`** — CLI 3.0 prints exact "missing variable" errors to users *and LLMs*; declaring them means the agent can prompt-fix instead of failing.
- **`files[].target`** — explicit target paths prevent wrong-location writes in odd project layouts.
- **Imports use `@/registry/...` paths** per the authoring guidelines so the CLI can rewrite imports correctly for any alias setup (OpenStatus needed a custom import-rewrite step — avoid that by following the convention).
- **Custom error messages** — registry authors can return error payloads the CLI shows verbatim; write them as repair instructions ("add X to components.json", "set FOO_TOKEN env var") so an agent can self-heal.

---

## 4. Scale the catalog: server-side search & lean payloads

- By default `shadcn search` fetches your whole `registry.json` and filters locally — fine up to hundreds of items.
- For thousands, implement **Dynamic Search**: respond to `registry.json?q=...&type=...&limit=...&offset=...` with matched items + a `pagination` object (`total/offset/limit/hasMore`). The presence of `pagination` opts the CLI into trusting your server-side filtering and preserves your ranking. Search results only need `name`, `type`, `description`.
- Design ranking deliberately: when you return pre-filtered results, the CLI does **not** re-rank. Put canonical items (buttons, cards, forms) ahead of niche variants.
- Keep item JSON lean until `add` time (full files/fetching happen then anyway).

---

## 5. Keep the registry verifiably healthy

shadcn's Registry Health monitor (experimental) checks, for directory-listed registries:
- **Hourly**: index online + schema-valid.
- **Daily**: rotating sample of items download and validate.
- **Weekly**: `shadcn add --dry-run` works on a rotating item.
Statuses: Observing / Healthy / Degraded (3 straight index failures, schema mismatch, <90% item pass rate, or 2 CLI failures) / Unavailable (>24h down, hidden after 7 days).

Mirror these checks in CI for your own registry:
```bash
npx shadcn@latest build            # regenerate static JSON from source
# validate every item against https://ui.shadcn.com/schema/registry-item.json
npx shadcn@latest add @acme/item --dry-run   # install simulation in a sandbox project
```
Treat `shadcn add --dry-run` in a clean scaffold as your integration test — it's exactly what the health monitor uses.

---

## 6. Recommended build setup

- Base off the official `shadcn-ui/registry-template`; host static JSON (`public/r/*.json`) via CDN or any server that can serve JSON.
- `shadcn build` in CI regenerates item JSON from source components; keep source in `registry/` and treat generated JSON as build artifacts. GitHub-hosted registries are a valid zero-infrastructure option (one `registry.json` at repo root).
- Auth for private registries: header/token-based with `${ENV_VAR}` interpolation in `components.json` — agents inherit this, and errors tell them what's missing.
- Review flow: `shadcn view @acme/item` to inspect the resolved payload before publishing — diff this in CI to catch accidental dependency or target drift.

## 7. Prioritized checklist for agent-optimization

1. Schema-conformant `registry.json` + items, validated in CI (health-style checks).
2. Rich `description` + `categories` on every item (semantic, intent-style).
3. `docs` field on items with usage guidance and do/don'ts.
4. Complete, version-pinned `registryDependencies` / `dependencies`; declared `envVars`; explicit `target`.
5. Custom error payloads written as repair instructions.
6. Publish `llms.txt` + per-item markdown docs.
7. Ship a registry-specific skill (skills.sh) for private/pattern-heavy registries.
8. Add dynamic search when the catalog gets large; design server-side ranking.
9. List in the Registry Directory for public reach (health monitoring kicks in).
10. CI: `shadcn build` + schema validation + `add --dry-run` in a sandbox.

## Sources
- https://ui.shadcn.com/docs/mcp — MCP server, config, supported registries
- https://ui.shadcn.com/docs/changelog/2025-08-cli-3-mcp — CLI 3.0: namespaces, search commands, MCP, LLM-oriented error handling
- https://ui.shadcn.com/docs/registry/getting-started — authoring guidelines (incl. LLM-oriented description guidance)
- https://ui.shadcn.com/docs/registry/registry-item-json — item schema: types, docs, meta, categories
- https://ui.shadcn.com/docs/registry/dynamic-search — server-side search + pagination contract
- https://ui.shadcn.com/docs/registry/health — health checks/scoring methodology
- https://ui.shadcn.com/docs/registry/github — GitHub registries, pinning, `shadcn view`
- https://ui.shadcn.com/docs/skills — skills + `shadcn info --json` project context
- https://www.openstatus.dev/blog/shadcn-component-registry — real-world build pipeline
- https://tailkits.com/blog/shadcn-registry/ — best practices (version pinning, auth)
- https://shadcnstudio.com/blog/shadcn-cli-v4-registry-base-and-registry-font/ — CLI v4 `registry:base`/`registry:font`
- https://github.com/shadcn-ui/registry-template — official starter
