# shadcn Portable Text Editor

A small [Portable Text](https://www.portabletext.org/) editor built with shadcn/ui. The home route is a live demo with a JSON preview.

## Run locally

```bash
pnpm install
pnpm dev
```

## Reuse the editor

`components/portable-text-editor.tsx` exports `PortableTextEditor`, `PortableTextToolbar`, `PortableTextStyleSelect`, `PortableTextMarkToggle`, `PortableTextListGroup`, `PortableTextListToggle`, `PortableTextAlignmentGroup`, `PortableTextAlignmentToggle`, and `PortableTextContent`. Compose them inside `PortableTextEditor` as shown in `components/portable-text-demo.tsx`.

`PortableTextEditor` accepts an optional `initialValue` of Portable Text blocks and calls `onChange(blocks)` after edits. `initialValue` is read when the editor mounts; it is not a controlled `value` prop. The schema supports paragraph, H1, H2, bold, italic, underline, bullet lists, numbered lists, and block alignment. Alignment is stored in a block's `textAlign` field; an absent field means left alignment.

## Checks

```bash
pnpm lint
pnpm format:check
pnpm build
```
