import { readFile } from "node:fs/promises"
import { join } from "node:path"
import {
  Children,
  Fragment,
  isValidElement,
  type ComponentProps,
  type ElementType,
  type ReactElement,
  type ReactNode,
} from "react"
import { Snippet } from "@/components/code"
import { AgentExample, AgentResource } from "@/components/docs/agent-example"
import { Note } from "@/components/docs/article"
import { blockUsage } from "@/components/docs/block-usage"
import { getArticle } from "@/components/docs/content"
import { PropsTable } from "@/components/docs/reference"
import { ExamplePanel } from "@/components/example"
import { ExampleCode, LiveExample, exampleSource } from "@/components/examples"
import { InstallCommand } from "@/components/install-command"
import { LibraryName } from "@/components/library"
import { Kbd } from "@/components/ui/kbd"
import { items } from "@/registry.json"
import { agentExamples } from "./agent-examples"
import {
  blocks,
  blockPages,
  blocksPage,
  docPages,
  homePage,
  installCommand,
  itemName,
  libraries,
  libraryQuery,
  markdownPath,
  pageTitle,
  siteName,
  sitePages,
  type Item,
  type Library,
  type SitePage,
} from "./catalog"
import { consumerCode, registrySource } from "./registry.mjs"

function is<T extends ElementType>(
  element: ReactElement,
  component: T,
): element is ReactElement<ComponentProps<T>, T> {
  return element.type === component
}

function code(value: string, language = "tsx") {
  return ["```" + language, value.trimEnd(), "```", "", ""].join("\n")
}

function libraryInfo(library: Library) {
  return libraries.find((item) => item.value === library)!
}

function alternatives(origin: string, path: string) {
  return libraries
    .map(
      ({ value, label }) =>
        `[${label}](${origin}${path}${libraryQuery(value)})`,
    )
    .join(" · ")
}

function articleLink(href: string, origin: string, library: Library) {
  const [path, id] = href.split("#")
  const page = sitePages.find((entry) => entry.href === path)
  if (!page) return new URL(href, origin).href
  const url = origin + markdownPath(path, library)
  if (!id) return url
  // The site's compact IDs differ from anchors derived from Markdown headings.
  const heading =
    "slug" in page
      ? getArticle(page).sections.find((section) => section.id === id)?.title
      : undefined
  return heading ? url + "#" + heading.toLowerCase().replaceAll(" ", "-") : url
}

export function llmsIndex(origin: string, library: Library) {
  const info = libraryInfo(library)
  const topics = (pages: SitePage[]) =>
    pages
      .map(
        (page) =>
          `- [${pageTitle(page)}](${origin}${markdownPath(page.href, library)}): ${page.description}`,
      )
      .join("\n")
  const payloads = items.filter(
    (item) =>
      !item.meta.primitiveLibrary || item.meta.primitiveLibrary === library,
  )
  return (
    [
      "# " + siteName,
      "> " + homePage.description,
      `Examples target ${info.label} (for example, \`${info.style}-nova\` in \`components.json\`). Match your project's UI library before installing. Use the core alone, add feature groups as needed, or install a complete block. Preserve customized files and the project's import aliases.`,
      "Choose an index for your project — " + alternatives(origin, "/llms.txt"),
      "## Getting started",
      topics([
        homePage,
        ...docPages.filter((page) => page.section === "Getting started"),
      ]),
      "## Components",
      topics(docPages.filter((page) => page.section === "Components")),
      "## Editor blocks",
      topics([blocksPage, ...blockPages]),
      "## Registry",
      [
        `- [Registry catalog](${origin}/r/registry.json): All UI libraries, dependencies, and file targets.`,
        ...payloads.map(
          (item) =>
            `- [${item.name}](${origin}/r/${item.name}.json): ${item.description}`,
        ),
      ].join("\n"),
      "## Optional",
      [
        `- [Complete documentation](${origin}/llms-full.txt${libraryQuery(library)}): All guides, references, and blocks for ${info.label}.`,
        "- [Portable Text Editor](https://www.portabletext.org/editor/): Editor concepts and underlying APIs.",
        "- [shadcn CLI](https://ui.shadcn.com/docs/cli): Inspect and install registry items.",
        "- [shadcn MCP server](https://ui.shadcn.com/docs/mcp): Connect an agent to configured registries.",
      ].join("\n"),
    ].join("\n\n") + "\n"
  )
}

// Read the same article nodes as the website. Interactive elements become
// usable source examples instead of empty preview placeholders.
export async function markdownPage(
  page: SitePage,
  origin: string,
  library: Library,
) {
  const info = libraryInfo(library)
  const install = (item: Item) => {
    const name = itemName(item, library)
    return (
      code(installCommand(item, library, origin), "bash") +
      `[Inspect ${name} source and dependencies](${origin}/r/${name}.json)\n\n`
    )
  }
  const snippet = (source: string, language?: string) =>
    code(consumerCode(source, library), language)

  async function render(node: ReactNode): Promise<string> {
    if (node == null || typeof node === "boolean") return ""
    if (typeof node === "string" || typeof node === "number")
      return String(node)
    if (Array.isArray(node))
      return (await Promise.all(Children.toArray(node).map(render))).join("")
    if (
      !isValidElement<{
        children?: ReactNode
        href?: string
        "aria-hidden"?: boolean | string
      }>(node)
    )
      throw new Error("Unexpected documentation content")
    const { type, props } = node
    if (props["aria-hidden"]) return ""
    if (is(node, InstallCommand)) return install(node.props.item)
    if (is(node, LibraryName))
      return node.props.styleName ? info.style + "-nova" : info.label
    if (is(node, Snippet))
      return snippet(node.props.source, node.props.language)
    if (is(node, AgentExample)) {
      const { source, language } = agentExamples(origin, library)[
        node.props.name
      ]
      return code(source, language)
    }
    if (is(node, LiveExample) || is(node, ExampleCode))
      return snippet(await exampleSource(node.props.name))
    if (is(node, ExamplePanel)) {
      if (!node.props.block) return snippet(node.props.source)
      const source = await readFile(
        join(process.cwd(), "registry/blocks", node.props.name + ".tsx"),
        "utf8",
      )
      return (
        install(node.props.name) + code(registrySource(source, library, true))
      )
    }
    if (is(node, PropsTable)) {
      return [
        "| Prop | Type | Behavior |",
        "| --- | --- | --- |",
        ...node.props.rows.map(([name, propType, behavior]) => {
          const cells = ["`" + name + "`", "`" + propType + "`", behavior]
          return (
            "| " +
            cells.map((cell) => cell.replaceAll("|", "\\|")).join(" | ") +
            " |"
          )
        }),
        "",
        "",
      ].join("\n")
    }
    const text = await render(props.children)
    if (is(node, Note)) return `> **${node.props.title}**\n> ${text.trim()}\n\n`
    if (is(node, Kbd)) return "`" + text + "` — "
    if (props.href) {
      const href = props.href
      const link = is(node, AgentResource)
        ? origin + href + libraryQuery(library)
        : articleLink(href, origin, library)
      // The overview cards contain a heading and a short description.
      if (/^#{2,3} /.test(text)) {
        const [title, ...rest] = text.trim().split("\n")
        return `- [${title.replace(/^#+ /, "").trim()}](${link}) — ${rest.join(" ").trim()}\n`
      }
      return `[${text}](${link})`
    }
    switch (type) {
      case Fragment:
      case "span":
      case "div":
        return text
      case "code":
        return "`" + text + "`"
      case "strong":
        return "**" + text + "**"
      case "h2":
      case "h3":
        return "### " + text.trim() + "\n\n"
      case "p":
        return text.trim() + "\n\n"
      case "li":
        return "- " + text.trim() + "\n"
      case "ul":
        return text + "\n"
      default:
        throw new Error(`Missing Markdown rendering in ${page.href}`)
    }
  }

  const heading = `# ${pageTitle(page)}\n\n> ${page.description}\n\n[Website](${origin}${page.href}) · [Docs index](${origin}/llms.txt${libraryQuery(library)})\n\nExamples use ${info.label}. ${alternatives(origin, markdownPath(page.href))}`
  const sections: string[] = [heading]
  if (page.href === "/") {
    sections.push(
      "## Get started",
      `[Install the core](${origin}${markdownPath("/docs/installation", library)}) or [compose your own toolbar](${origin}${markdownPath("/docs/composition", library)}). See [all four blocks](${origin}${markdownPath("/blocks", library)}) or [work with an agent](${origin}${markdownPath("/docs/agents", library)}).`,
      "## Document editor",
      "The interactive playground shows the live Portable Text block array next to the editor.",
      install("document-editor"),
      await render(
        blockUsage(blocks.find((b) => b.slug === "document-editor")!),
      ),
    )
  } else if ("slug" in page) {
    const article = getArticle(page)
    sections.push(await render(article.intro))
    for (const section of article.sections) {
      sections.push("## " + section.title, await render(section.content))
    }
  }
  return (
    sections
      .map((part) => part.trim())
      .filter(Boolean)
      .join("\n\n") + "\n"
  )
}

export async function fullMarkdown(origin: string, library: Library) {
  const articles = await Promise.all(
    sitePages.map((page) => markdownPage(page, origin, library)),
  )
  return articles.join("\n---\n\n")
}
