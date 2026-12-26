import Link from "next/link"
import { InstallCommand } from "@/components/install-command"
import { LibraryName } from "@/components/library"
import type { Article } from "./article"
import { AgentExample, AgentResource } from "./agent-example"

export const agents: Article = {
  sections: [
    {
      id: "prompt",
      title: "Give your agent a starting point",
      content: (
        <>
          <p>
            This registry is agent-friendly. Every guide, component reference,
            and block is available as Markdown with working examples. Agents can
            read the source and installation instructions without running the
            site’s JavaScript.
          </p>
          <p>
            Match the library in the header to the <code>style</code> in{" "}
            <code>components.json</code>. For example, a project using{" "}
            <code>
              <LibraryName styleName />
            </code>{" "}
            needs <LibraryName /> controls. Copy this prompt and adapt the task
            to your app.
          </p>
          <AgentExample name="prompt" />
          <p>
            If the agent runs on another machine, replace any localhost URLs
            with a registry URL it can reach. You can also paste a page’s
            Markdown directly into the conversation.
          </p>
        </>
      ),
    },
    {
      id: "markdown",
      title: "Read the docs as Markdown",
      content: (
        <>
          <p>
            Use <strong>Copy page</strong> to paste a single page into a
            conversation. The adjacent menu opens the Markdown or copies its
            URL. To find several pages, start with the index.
          </p>
          <ul>
            <li>
              <AgentResource href="/llms.txt">llms.txt</AgentResource> lists the
              guides, references, blocks, and registry files.
            </li>
            <li>
              <AgentResource href="/llms-full.txt">llms-full.txt</AgentResource>{" "}
              includes the complete documentation in one request.
            </li>
            <li>
              <AgentResource href="/docs/composition.md">
                Build an editor
              </AgentResource>{" "}
              walks through the primitives in six steps.
            </li>
            <li>
              <AgentResource href="/blocks.md">Editor blocks</AgentResource>{" "}
              links to each prebuilt editor’s source, installation, and usage.
            </li>
          </ul>
          <p>
            Append <code>.md</code> to a page URL or send{" "}
            <code>Accept: text/markdown</code>. The home page is{" "}
            <AgentResource href="/index.md">index.md</AgentResource>. Markdown
            defaults to Base UI. Choose <code>?library=radix</code> or{" "}
            <code>?library=react-aria</code> to change the commands and imports,
            including in both index files.
          </p>
          <AgentExample name="fetch" />
        </>
      ),
    },
    {
      id: "registry",
      title: "Inspect and install an item",
      content: (
        <>
          <p>
            Read the <a href="/r/registry.json">registry catalog</a> and match
            the item name to the project. The core is <code>editor</code>. Other
            items end in <code>-base</code>, <code>-radix</code>, or{" "}
            <code>-react-aria</code>.
          </p>
          <p>
            Fetch <code>/r/{"{name}"}.json</code> to inspect dependencies, file
            targets, and source before installation. Resolve{" "}
            <code>meta.documentation</code> against the registry origin to read
            the matching Markdown guide.
          </p>
          <p>
            For example, install the{" "}
            <Link href="/blocks/simple-editor">Simple editor</Link> directly in
            a <LibraryName /> project.
          </p>
          <InstallCommand item="simple-editor" />
          <p>
            Keep the project’s existing import aliases and review overwrite
            prompts for shared files. Verify the editor can reopen the stored
            value and that edits reach the form. See{" "}
            <Link href="/docs/schema">Schema and rendering</Link> before
            changing the document format.
          </p>
        </>
      ),
    },
    {
      id: "mcp",
      title: "Use the shadcn CLI or MCP server",
      content: (
        <>
          <p>
            For repeated use, add the <code>@pte</code> entry to the existing{" "}
            <code>registries</code> object in <code>components.json</code>. Keep
            the rest of the file intact.
          </p>
          <AgentExample name="registry" />
          <p>
            Search the registry, inspect the item for <LibraryName />, then add
            it.
          </p>
          <AgentExample name="commands" />
          <p>
            The <a href="https://ui.shadcn.com/docs/mcp">shadcn MCP server</a>{" "}
            reads the same registry configuration. Once your agent is connected,
            ask it to search <code>@pte</code> for <code>simple-editor</code>,
            show the example for <LibraryName />, and prepare the add command.
            For setup details, see{" "}
            <a href="https://ui.shadcn.com/docs/registry/namespace">
              registry namespaces
            </a>
            .
          </p>
        </>
      ),
    },
  ],
}
