import Link from "next/link"
import { ExampleCode } from "@/components/examples"
import { Snippet } from "@/components/code"
import type { blocks } from "@/lib/catalog"

export function blockUsage({ slug, component }: (typeof blocks)[number]) {
  return (
    <>
      {slug === "form-editor" ? (
        <>
          <p className="docs-copy">
            Place the field inside your own form. Give it a unique{" "}
            <code>name</code> and a <code>label</code>. Read the serialized
            blocks from <code>FormData</code> at submit time. The optional{" "}
            <code>required</code> prop rejects empty and whitespace-only input.
            A native reset restores the initial value.
          </p>
          <ExampleCode name="form" />
        </>
      ) : (
        <>
          <Snippet
            fileName="my-editor.tsx"
            source={`"use client"

import { ${component} } from "../blocks/${slug}"
import type { PortableTextValue } from "../shared/editor"

export function MyEditor({
  value,
  onChange,
}: {
  value?: PortableTextValue
  onChange: (blocks: PortableTextValue) => void
}) {
  return (
    <${component}
      initialValue={value}
      onChange={onChange}
      contentProps={{ placeholder: "Start writing..." }}
    />
  )
}`}
          />
          <p className="docs-copy">
            Use <code>initialValue</code> to open a document. Save the array
            passed to <code>onChange</code> as the writer edits. Change the
            editor’s React <code>key</code> to open a different document.
          </p>
        </>
      )}
      <p className="docs-copy">
        All four blocks use the{" "}
        <Link href="/docs/schema">same default schema</Link>. Match the visible
        controls to your schema when customizing them.
      </p>
    </>
  )
}
