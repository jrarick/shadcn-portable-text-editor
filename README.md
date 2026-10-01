# shadcn Portable Text Editor

A small [Portable Text](https://www.portabletext.org/) editor built with shadcn/ui. The home route is a live demo with a JSON preview.

## Run locally

```bash
pnpm install
pnpm dev
```

## Reuse the editor

`components/portable-text-editor.tsx` exports `PortableTextEditor`, `PortableTextToolbar`, `PortableTextStyleSelect`, `PortableTextMarkToggle`, `PortableTextListGroup`, `PortableTextListToggle`, `PortableTextAlignmentGroup`, `PortableTextAlignmentToggle`, `PortableTextContent`, `PortableTextLinkButton`, `PortableTextLinkPopover`, `PortableTextImageButton`, and `PortableTextImagePopover`. Compose them inside `PortableTextEditor` as shown in `components/portable-text-demo.tsx`.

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

## Images

Compose `PortableTextImageButton` in the toolbar and `PortableTextImagePopover` beside `PortableTextContent`, inside `PortableTextEditor`. Add image opens a dialog with an HTTP/HTTPS image URL, optional alt text, optional caption, and a preview refreshed when the URL field loses focus. Save inserts after the selected block without replacing selected text; in an untouched editor it inserts at the beginning. Invalid URLs show “Enter a valid URL” and retain the draft.

Images are stored as `{ _type: "image", _key, src, alt, caption }` block objects. Missing alt text and captions render as empty. Images load directly from their hosted URLs, scale to the editor width without cropping, and show a fallback if loading fails. A valid URL can still be saved when the image cannot load.

Selecting an image shows Edit and Remove actions; the toolbar button also edits the selected image. Edits remain local until Save. Cancel, Escape, and dismissal discard changes and restore selection and editor focus. Removal preserves surrounding content, and image changes support undo and redo. File uploads, inline images, resizing, and alignment controls are not included.
