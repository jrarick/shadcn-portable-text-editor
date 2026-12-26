import { itemName, libraryQuery, markdownPath, type Library } from "./catalog"

export function agentExamples(origin: string, library: Library) {
  const item = itemName("simple-editor", library)
  const index = origin + "/llms.txt" + libraryQuery(library)
  const topic = "/docs/components/links"
  return {
    prompt: {
      fileName: "Prompt",
      language: "text",
      source: `Read ${index}
Check components.json for the UI library and import aliases.
Add a comment editor with bold, italic, and links. Use the
matching Simple editor block and preserve customized files.
Store the Portable Text array in the existing form.
Run the project's type check and test submitting a new link.`,
    },
    fetch: {
      fileName: "Terminal",
      language: "bash",
      source: `curl -fsS "${origin}${markdownPath(topic, library)}"
curl -fsS -H "Accept: text/markdown" "${origin}${topic}${libraryQuery(library)}"`,
    },
    registry: {
      fileName: "components.json",
      language: "json",
      source: JSON.stringify(
        { registries: { "@pte": origin + "/r/{name}.json" } },
        null,
        2,
      ),
    },
    commands: {
      fileName: "Terminal",
      language: "bash",
      source: `pnpm dlx shadcn@latest search @pte -q simple-editor
pnpm dlx shadcn@latest view @pte/${item}
pnpm dlx shadcn@latest add @pte/${item}`,
    },
  }
}
export type AgentExampleName = keyof ReturnType<typeof agentExamples>
