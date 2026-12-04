# Portable Text editor registry

One composable document-editor block, available with Base UI, Radix, or React Aria. Each version supports undo/redo, headings, blockquotes, text marks, nested lists, alignment, links, and hosted images using the same Portable Text schema.

## Run the demo

```sh
pnpm install
pnpm dev
```

Open the local server. The library switcher starts a fresh empty editor each time the library changes, resetting the document, JSON output, history, selection, and overlays. Selecting the active library does not reset anything. Demo state is not persisted.

## Install a block

Keep the registry server running, then run one command **in your consumer project**:

```sh
# Base UI shadcn project (base-nova, etc.)
pnpm dlx shadcn@latest add http://localhost:3000/r/document-editor-base.json

# Radix shadcn project (radix-nova, etc.)
pnpm dlx shadcn@latest add http://localhost:3000/r/document-editor-radix.json

# React Aria shadcn project (aria-nova, etc.)
pnpm dlx shadcn@latest add http://localhost:3000/r/document-editor-react-aria.json
```

Use the port and hostname shown by your running server. The demo's copyable command uses its current origin. The registry catalog is available at `/r/registry.json`. A public deployment or registered namespace is not required.

The variant must match the primitive library in the consumer's `components.json`. The block reuses that project's shadcn components and theme; it does not replace them with private controls. Do not overwrite customized primitives just to install this block. Use a current shadcn CLI with registry target-placeholder and React Aria support.

Example for Base UI (replace `base` with `radix` or `react-aria` as appropriate):

```tsx
"use client"

import { useState } from "react"
import {
  PortableTextDocumentEditor,
  type PortableTextValue,
} from "@/components/portable-text/base/document-editor"

const initialValue: PortableTextValue = []

export function MyEditor() {
  const [value, setValue] = useState<PortableTextValue>(initialValue)
  return (
    <>
      <PortableTextDocumentEditor
        initialValue={initialValue}
        onChange={setValue}
        className="w-full"
      />
      <pre>{JSON.stringify(value, null, 2)}</pre>
    </>
  )
}
```

`initialValue` initializes one editor session, rather than controlling its value. Remount with a new React `key` to load a different document. `onChange` emits the complete current Portable Text value on mutation. Custom aliases in `components.json` determine the installed paths and imports.

Installed blocks are React components with no Next.js imports. If using Next.js, follow your application's editor SSR requirements; this demo loads the editor on the client. The block excludes the library switcher, cards, installation controls, and JSON viewer.

## Source organization

- `registry/shared/`: editor root and content surface, schema, document renderers, feature controllers, URL validation, and normalized dismissal intents. No primitive-library imports.
- `registry/base/`, `registry/radix/`, `registry/react-aria/`: native controls, forms, overlays, and editable document-editor compositions. Add future blocks alongside the existing composition.
- `components/preview-ui/`: official Nova components downloaded with the shadcn CLI, isolated by library for simultaneous previews. These do not ship in registry payloads. Keep project-specific behavior in registry compositions.
- `components/ui/`: existing site-shell primitives. Do not edit them directly.

There is one source for shared behavior. Each block includes its required shared files plus one library variant; no runtime library-switching provider ships to consumers. The default schema includes links and images; the lower-level shared root accepts schema definitions, render nodes, and children for future compositions.

## Registry build and verification

```sh
pnpm registry:build       # Generate manifest and static /r payloads
pnpm registry:check       # Validate schemas and compare deterministic output
pnpm test                 # Feature-controller and validation unit tests
pnpm exec playwright install chromium
pnpm test:e2e             # Three-library browser behavior suite
pnpm test:install         # Fresh custom-alias consumer installs and React rendering
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```

`predev` and `prebuild` generate registry payloads automatically. `registry.json` is the generated, committed manifest; `public/r/` is generated and ignored. The build uses the shadcn CLI and rewrites preview UI imports to consumer UI imports before installation. Re-run the build after editing registry sources while a development server is running.

`test:install` requires a running registry server and network access for official registry components and npm dependencies. It creates temporary projects, installs all three variants with custom component aliases, checks types and dependency isolation, and renders each in plain React through Vite. It cleans up the projects afterward. Set `REGISTRY_ORIGIN` to use another server origin.

Public hosting, additional editor arrangements, schema/configuration builders, file uploads, and persistence integrations are deferred. Hosted image URLs are validated HTTP/HTTPS URLs; alt text and captions are optional. Library variants share document behavior while retaining their native control and overlay APIs.
