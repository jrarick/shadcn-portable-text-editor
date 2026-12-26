import Link from "next/link"
import { ArrowUpRightIcon } from "lucide-react"
import { ExamplePanel } from "@/components/example"
import { blockPages, type Block } from "@/lib/catalog"
import type { Article, ArticleSection } from "./article"
import { BlockIllustration } from "./block-illustration"
import { blockUsage } from "./block-usage"
import { PropsTable } from "./reference"

export const blocksOverview: Article = {
  intro: (
    <div className="grid gap-5 sm:grid-cols-2">
      {blockPages.map(({ href, slug, title, description }) => (
        <Link
          key={slug}
          id={slug}
          href={href}
          className="group flex min-w-0 flex-col overflow-hidden rounded-xl border transition-colors hover:border-foreground/30"
        >
          <div
            aria-hidden="true"
            className="flex h-44 items-center justify-center overflow-hidden border-b bg-muted/40 px-5 sm:h-48"
          >
            <BlockIllustration block={slug} />
          </div>
          <div className="flex flex-col gap-1.5 p-5">
            <h2 className="flex items-center justify-between gap-3 font-semibold tracking-tight">
              {title}
              <ArrowUpRightIcon
                className="size-4 text-muted-foreground group-hover:text-foreground"
                aria-hidden="true"
              />
            </h2>
            <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
              {description}
            </p>
          </div>
        </Link>
      ))}
    </div>
  ),
  sections: [],
}

const details: Record<Block, ArticleSection> = {
  "simple-editor": {
    id: "toolbar",
    title: "Customize the toolbar",
    content: (
      <p>
        Select a word and choose Bold or Italic. To add an underline button,
        place <code>{'<PortableTextMarkToggle mark="underline" />'}</code> next
        to the other <Link href="/docs/components/marks">text marks</Link> in{" "}
        <code>simple-editor.tsx</code>. The default schema already supports
        underline. To limit the content a comment can contain,{" "}
        <Link href="/docs/schema#custom">supply a smaller schema</Link>.
      </p>
    ),
  },
  "document-editor": {
    id: "toolbar",
    title: "Choose the controls",
    content: (
      <>
        <p>
          In <code>document-editor.tsx</code>, each group inside{" "}
          <code>PortableTextToolbar</code> can be moved or removed. For a
          text-only workflow, remove the <code>PortableTextImage</code> button
          and its import. Existing image blocks still render with the default
          schema.
        </p>
        <p>
          See <Link href="/docs/components/images">Images</Link> for hosted
          image URLs and captions, or{" "}
          <Link href="/docs/composition">Build an editor</Link> to assemble the
          same controls one group at a time.
        </p>
      </>
    ),
  },
  "floating-editor": {
    id: "selection",
    title: "Work with a selection",
    content: (
      <>
        <p>
          Select a phrase, then press <code>Alt + F10</code> to focus the first
          button. Use the arrow keys to move between controls. Press{" "}
          <code>Escape</code> to dismiss the toolbar and return to the editor.
        </p>
        <p>
          The toolbar follows the selection as you scroll. Keep the{" "}
          <Link href="/docs/components/links">link popover</Link> inside the
          link provider so it can finish editing a URL when focus leaves the
          text.
        </p>
      </>
    ),
  },
  "form-editor": {
    id: "validation",
    title: "Validate and reset",
    content: (
      <p>
        Submit the empty example to focus the field and see the required
        message. Type a response and submit again. Read the latest block array
        by parsing the JSON string from <code>FormData</code> under the field’s{" "}
        <code>name</code>. Reset clears the error and restores{" "}
        <code>initialValue</code>.
      </p>
    ),
  },
}

export function blockArticle(block: (typeof blockPages)[number]): Article {
  const form = block.slug === "form-editor"
  return {
    intro: <ExamplePanel block name={block.slug} />,
    sections: [
      { id: "usage", title: "Usage", content: blockUsage(block) },
      details[block.slug],
      {
        id: "api",
        title: "API reference",
        content: (
          <>
            <p>
              <code>{block.component}</code> accepts the{" "}
              <Link href="/docs/components/editor#api">editor props</Link>{" "}
              {form ? "except children and editorRef" : "except children"}. Pass
              options for the editable surface through <code>contentProps</code>
              .
            </p>
            <PropsTable
              rows={
                form
                  ? [
                      [
                        "name",
                        "string",
                        "Required. The key used to serialize the field in FormData.",
                      ],
                      [
                        "label",
                        "ReactNode",
                        "Required. A visible label for the editable field.",
                      ],
                      [
                        "description",
                        "ReactNode",
                        "Optional instructions displayed below the editor.",
                      ],
                      [
                        "required",
                        "boolean",
                        "Rejects blank and whitespace-only input. Defaults to false.",
                      ],
                      [
                        "requiredMessage",
                        "string",
                        "Text shown when a required field is empty.",
                      ],
                      [
                        "contentProps",
                        "PortableTextEditableProps",
                        "Options for the editable surface, such as placeholder.",
                      ],
                    ]
                  : [
                      [
                        "contentProps",
                        "PortableTextEditableProps",
                        "Includes placeholder, aria-label, and className for the editable surface.",
                      ],
                    ]
              }
            />
          </>
        ),
      },
    ],
  }
}
