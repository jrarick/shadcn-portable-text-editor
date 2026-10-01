# shadcn Portable Text Editor

A small [Portable Text](https://www.portabletext.org/) editor built with shadcn/ui. The home route is a live demo with a JSON preview.

## Run locally

```bash
pnpm install
pnpm dev
```

## Reuse the editor

`components/portable-text-editor.tsx` exports `PortableTextEditor`, `PortableTextToolbar`, `PortableTextStyleSelect`, `PortableTextMarkToggle`, `PortableTextListGroup`, `PortableTextListToggle`, `PortableTextAlignmentGroup`, `PortableTextAlignmentToggle`, and `PortableTextContent`, `PortableTextLinkButton`, and `PortableTextLinkPopover`. Compose them inside `PortableTextEditor` as shown in `components/portable-text-demo.tsx`.

`PortableTextEditor` accepts an optional `initialValue` of Portable Text blocks and calls `onChange(blocks)` after edits. `initialValue` is read when the editor mounts; it is not a controlled `value` prop. The schema supports paragraph, H1–H6, blockquote, bold, italic, underline, strikethrough, highlight, bullet lists, numbered lists, links, and block alignment. Alignment is stored in a block's `textAlign` field; an absent field means left alignment.

List markers cycle every three nesting levels: numbered lists use decimal numbers, lowercase letters, then lowercase Roman numerals; bullet lists use filled circles, outline circles, then squares. Level four repeats the level-one marker style while keeping its indentation.

## Checks

```bash
pnpm lint
pnpm format:check
pnpm build
```

## Links

Compose `PortableTextLinkButton` in the toolbar and `PortableTextLinkPopover` beside `PortableTextContent`, inside `PortableTextEditor`. Select text and choose Add link; creation requires a nonempty selection. Placing the caret inside an existing link shows Open, Edit, and Remove actions. The toolbar button also edits the active link.

Links are stored in each block’s `markDefs` as `{ _type: "link", _key, href, openInNewTab }`; spans reference the annotation key in `marks`. Missing `openInNewTab` means false. The editor displays link text without navigating; the preview’s Open action opens a separate tab. Content renderers should apply `target="_blank"` and `rel="noopener noreferrer"` when `openInNewTab` is true.

Save validates the destination with Zod and commits a trimmed HTTP/HTTPS URL, including localhost URLs. Relative paths, standalone fragments, `mailto:`, and `tel:` are not accepted. Invalid destinations show an inline error. Cancel, Escape, and dismissal discard the draft. Removing a link keeps its text and other formatting. Selecting multiple blocks or links supports applying a new destination; the preview appears only for one unambiguous link in one block.

Existing non-HTTP annotations retain their content and remain editable or removable. Their preview omits Open; saving requires an HTTP/HTTPS destination.
