# Portable Text for shadcn/ui

Install an editable React editor in one command, or compose a toolbar around a shared Portable Text core. The registry includes Base UI, Radix, and React Aria variants. The same files power the interactive docs and the shadcn downloads.

## Run the site

Use Node.js 24 and the pnpm version pinned in `package.json`.

```sh
pnpm install
pnpm dev
```

Open the URL printed by Next.js.

- `/` pairs an editable example with its live Portable Text JSON.
- `/docs/installation` covers project setup. `/docs/composition` builds an editor in six steps.
- `/docs/components` lists the nine component references. `/docs/schema` shows how to restrict the editor and supply matching renderers.
- `/docs/agents` shows how to give an agent the right guide and inspect the source before installing a block.
- `/blocks` is a visual index. Each block has a page with an editable preview, install command, source files, usage, and API notes. The four routes are `/blocks/simple-editor`, `/blocks/document-editor`, `/blocks/floating-editor`, and `/blocks/form-editor`.

Your library selection persists across pages. Switching libraries starts a fresh example. Preview and Code share one editing session. The site never saves editor contents or submits feedback to a backend.

## Install in a React project

Start with a TypeScript project configured for [shadcn/ui](https://ui.shadcn.com/docs/installation), Tailwind v4, and React 19.2.8 or a newer React 19 release. Check your `components.json` style to choose the matching library.

| Style example | Registry suffix | Installed directory under your components alias |
| ------------- | --------------- | ----------------------------------------------- |
| `base-nova`   | `base`          | `portable-text/base`                            |
| `radix-nova`  | `radix`         | `portable-text/radix`                           |
| `aria-nova`   | `react-aria`    | `portable-text/react-aria`                      |

Copy the full command from the site. For example, with a local registry on port 3000 and a Base UI app, run this in the **app** directory.

```sh
pnpm dlx shadcn@latest add http://localhost:3000/r/document-editor-base.json
```

```tsx
"use client"

import { PortableTextDocumentEditor } from "@/components/portable-text/base/document-editor"
import type { PortableTextValue } from "@/components/portable-text/shared/editor"

export function ArticleEditor({
  id,
  body,
  save,
}: {
  id: string
  body: PortableTextValue
  save: (value: PortableTextValue) => void
}) {
  return (
    <PortableTextDocumentEditor
      key={id}
      initialValue={body}
      onChange={save}
      contentProps={{ "aria-label": "Article body" }}
    />
  )
}
```

The CLI respects your configured aliases. Adjust examples that assume `@/components` if your alias differs. The installed code has no Next.js imports or runtime library switcher.

### Registry items

The catalog at `/r/registry.json` lists 25 items. Replace `<library>` with the suffix from the table above. Each item is available as `/r/<item>.json`.

| Item                         | Includes                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------ |
| `editor`                     | Editor root, editable surface, schema, renderers, and list provider. Works without a UI library. |
| `toolbar-<library>`          | Toolbar, separator, text marks, undo, and redo.                                                  |
| `block-formatting-<library>` | Headings, blockquote, lists, and alignment.                                                      |
| `links-<library>`            | Link button, editor, preview, and removal.                                                       |
| `images-<library>`           | Hosted image dialog with alt text and caption, preview, and removal.                             |
| `simple-editor-<library>`    | Bold, italic, and links.                                                                         |
| `document-editor-<library>`  | All four feature groups.                                                                         |
| `floating-editor-<library>`  | Selection toolbar with marks and links. Alt + F10 moves focus into it.                           |
| `form-editor-<library>`      | A field for a native form, with validation and reset.                                            |

Each group includes the core and the toolbar files it needs. Add groups incrementally and decline overwrite prompts for customized files. Review differences before accepting an update.

## Working with agents

The site is agent-friendly. On any guide, component reference, or block page, use **Copy page** to copy the current library’s Markdown. The menu next to it opens the source or copies its URL. The agent guide includes a ready-to-use prompt.

- Start with `/llms.txt` for the [documentation index](https://llmstxt.org/) and registry URLs. Use `/llms-full.txt` for all the guides, reference tables, and examples in one request.
- Request `/index.md`, `/docs.md`, `/blocks.md`, or any nested guide or block with a `.md` suffix. For example, `/blocks/simple-editor.md` includes the block’s source and usage. A request for the HTML page with `Accept: text/markdown` returns the same Markdown. Neither method requires JavaScript.
- Base UI is the default. Append `?library=radix` or `?library=react-aria` to any of these resources to select the right commands, imports, links, and examples.
- Inspect `/r/registry.json` for the full catalog. Each `/r/<item>.json` contains source and dependencies. Resolve its `meta.documentation` path against the registry origin for the matching guide.

```sh
curl -fsS 'http://localhost:3000/llms.txt?library=radix'
curl -fsS 'http://localhost:3000/docs/components/links.md?library=radix'
curl -fsS -H 'Accept: text/markdown' 'http://localhost:3000/docs/composition?library=radix'
```

To use the [shadcn MCP server](https://ui.shadcn.com/docs/mcp) or CLI, merge this namespace into the consumer’s `components.json`. Use the public registry origin when the agent runs on another machine.

```json
{
  "registries": {
    "@pte": "http://localhost:3000/r/{name}.json"
  }
}
```

```sh
pnpm dlx shadcn@latest search @pte -q simple-editor
pnpm dlx shadcn@latest view @pte/simple-editor-radix
pnpm dlx shadcn@latest add @pte/simple-editor-radix
```

## Content and persistence

- `initialValue` starts a session. Change the React `key` to open another document. `onChange` receives a complete block array on mutation.
- The form block takes `name` and `label`. Read `new FormData(form).get(name)` at submit time for the latest serialized blocks. Optional `required` rejects empty or whitespace-only input. Resetting the form restores the original document.
- Every block uses the same schema. A smaller toolbar can still display and preserve rich content. Supply `schemaDefinition` and `nodes` to customize the schema and renderers. Mount only the controls those types support.
- If the engine emits an invalid-value event, the editor reports the failure through `onInvalidValue` and stops emitting partial changes. Keep the original document and reopen it with a compatible schema.
- Image blocks reference hosted URLs. The browser loads the image directly. Links and images accept absolute HTTP and HTTPS URLs without credentials. Applications own file hosting, authorization, validation of stored content, and persistence.

For underlying concepts see the Portable Text guides on [schemas](https://www.portabletext.org/editor/concepts/portabletext/), [rendering](https://www.portabletext.org/editor/guides/custom-rendering/), [clipboard behavior](https://www.portabletext.org/editor/concepts/clipboard/), and [custom toolbars](https://www.portabletext.org/editor/guides/customize-toolbar/).

## Development

- `registry/shared` contains the editor core and headless behavior. `registry/base`, `registry/radix`, and `registry/react-aria` contain the native controls and overlays.
- Author a block once in `registry/blocks` and a runnable example once in `registry/examples`. Import controls through `../base/` and shared code through `../shared/`. `scripts/previews.mjs` creates library-specific preview modules under the ignored `registry/generated` directory.
- `components/ui` holds official shadcn primitives for the site. `components/preview-ui` holds the isolated library previews. Use the official shadcn CLI for primitive changes and put project-specific behavior in composed components.
- `lib/catalog.ts` drives routes, navigation, search, the sitemap, and the documentation index. `lib/markdown.ts` renders the articles in `components/docs` as Markdown using the same examples and install commands. Add a Markdown renderer and a test when introducing a new kind of article content.
- `lib/registry.mjs` maps each UI library to its imports for the installed source, previews, and examples. React Aria composes its field helpers from the library’s own group, label, and text primitives.
- `scripts/registry.mjs` follows imports to build standalone payloads. It uses the shadcn CLI to generate items and maps preview imports to the consumer’s UI alias. Commit the generated `registry.json`. The built `public/r` directory is ignored.
- The three Portable Text dependencies are pinned together. When upgrading them, check the editor and toolbar React peer requirements and rerun the consumer tests.

`pnpm install` prepares preview modules. `pnpm dev` and `pnpm build` regenerate the registry before starting Next.js. Run `pnpm registry:build` after changing registry sources while the dev server is running.

### Verify a release

```sh
pnpm exec playwright install chromium
pnpm audit
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm registry:check
pnpm test:e2e
pnpm test:install
```

The browser tests use the production build on loopback port 3189. Set `PLAYWRIGHT_BASE_URL` to use an existing server. The tests cover keyboard and touch interaction, forms, navigation, clipboard actions, mobile layout, themes, and automated accessibility checks.

To run the same suite in Chromium, Firefox, and WebKit, install the other browsers with `pnpm exec playwright install firefox webkit` and run `pnpm test:e2e --browser=all`. The suite reads back the system clipboard in Chromium. Firefox uses a narrow touch viewport because Playwright’s mobile viewport mode is unavailable in that engine.

The installation suite serves the generated files on an ephemeral local port. It needs network access for official shadcn components and npm dependencies. It creates temporary React projects with custom aliases, installs every block by URL, verifies `@pte` search and inspection, and installs feature groups through the namespace. It compiles the guide with strict TypeScript checks and runs Vite and Chromium at each installation step. To narrow a run, set `TEST_LIBRARY=react-aria` or `TEST_ITEM=groups`. Set `TEST_REGISTRY_ORIGIN` to check a hosted build.

### Deploy

Set `REGISTRY_ORIGIN` in both the build and runtime environments to the public HTTPS origin without a path. The registry catalog, install commands, Markdown, canonical links, social metadata, and sitemap share this origin. The build also recognizes `VERCEL_PROJECT_PRODUCTION_URL`. With neither set, local previews use the request host and the catalog’s homepage is `/`.

Run `pnpm build` and serve the Next.js app with `pnpm start` or a compatible host. If a CDN caches page responses ahead of Next.js, include the `Accept` header in the page cache key. Keep the `library` query parameter in cache keys for Markdown and text resources.

Check `/robots.txt`, `/sitemap.xml`, and `/llms.txt` on the deployed host. The shared 1200 × 630 Open Graph and Twitter card at `/opengraph-image` renders from the project logo, local Geist fonts, and editor artwork in `app/opengraph-image.tsx`.
