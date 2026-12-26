"use client"

import { type ReactNode } from "react"
import { FileCode2Icon } from "lucide-react"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import { CopyButton } from "@/components/copy-button"
import { consumerCode } from "@/lib/registry.mjs"
import { useLibrary } from "@/components/library"

export function Snippet({
  source,
  fileName = "editor.tsx",
  language = "tsx",
}: {
  source: string
  fileName?: string
  language?: string
}) {
  const { library } = useLibrary()
  const code = consumerCode(source, library)
  return (
    <SourceCode
      code={code}
      language={language}
      title={
        <CodeBlockTitle>
          <FileCode2Icon aria-hidden="true" />
          {fileName}
        </CodeBlockTitle>
      }
    />
  )
}

export function SourceCode({
  code,
  title,
  language = "tsx",
}: {
  code: string
  title: ReactNode
  language?: string
}) {
  const lines = useHighlightedCode(code, language)
  return (
    <CodeBlock className="bg-muted/35 text-[13px]">
      <CodeBlockHeader className="border-b pt-2.5 pb-2.5">
        {title}
        <CodeBlockActions>
          <CopyButton value={code} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent
        aria-label="Source code"
        className="max-h-[min(60vh,32rem)]"
        lineNumbers={lines.length > 8}
      >
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}
