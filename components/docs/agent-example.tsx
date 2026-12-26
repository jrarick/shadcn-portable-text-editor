"use client"

import { Snippet } from "@/components/code"
import { useLibrary } from "@/components/library"
import { agentExamples, type AgentExampleName } from "@/lib/agent-examples"
import { libraryQuery } from "@/lib/catalog"

export function AgentExample({ name }: { name: AgentExampleName }) {
  const { library, origin } = useLibrary()
  return <Snippet {...agentExamples(origin, library)[name]} />
}

export function AgentResource({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  const { library } = useLibrary()
  return <a href={href + libraryQuery(library)}>{children}</a>
}
