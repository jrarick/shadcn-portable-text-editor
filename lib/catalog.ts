import { libraries, libraryQuery } from "./registry.mjs"
export { libraries, libraryQuery }

export type Library = (typeof libraries)[number]["value"]

export const guides = [
  {
    slug: "",
    title: "Introduction",
    description:
      "A collection of composable React components for building a Portable Text editor with shadcn/ui.",
  },
  {
    slug: "installation",
    title: "Installation",
    description:
      "Set up a shadcn project and install your first Portable Text editor.",
  },
  {
    slug: "composition",
    title: "Build an editor",
    description:
      "Start with an editable paragraph. Add a toolbar, links, block formatting, and images one step at a time.",
  },
  {
    slug: "schema",
    title: "Schema and rendering",
    description:
      "Choose which content your editor accepts and how that content appears while you write.",
  },
  {
    slug: "agents",
    title: "Working with agents",
    keywords: [
      "llms.txt",
      "llms-full.txt",
      "MCP",
      "AI",
      "Markdown",
      "namespace",
    ],
    description:
      "Give a coding agent the right Markdown guide, install command, and source files for your project.",
  },
] as const

export const components = [
  {
    slug: "editor",
    title: "Editor",
    group: "editor",
    description:
      "Create an editing session and render the editable surface with a shared schema and default renderers.",
  },
  {
    slug: "toolbar",
    title: "Toolbar",
    group: "toolbar",
    description:
      "Arrange formatting controls in a keyboard-accessible toolbar that wraps on narrow screens.",
  },
  {
    slug: "marks",
    title: "Text marks",
    group: "toolbar",
    description:
      "Apply bold, italic, underline, strikethrough, or highlight to selected text.",
  },
  {
    slug: "history",
    title: "History",
    group: "toolbar",
    description: "Undo and redo changes within a single editor session.",
  },
  {
    slug: "styles",
    title: "Block styles",
    group: "block-formatting",
    description:
      "Switch a paragraph between normal text, six heading levels, and a blockquote.",
  },
  {
    slug: "lists",
    title: "Lists",
    group: "block-formatting",
    description:
      "Turn paragraphs into bulleted or numbered lists and nest items with the keyboard.",
  },
  {
    slug: "alignment",
    title: "Alignment",
    group: "block-formatting",
    description:
      "Align the selected blocks to the left, center, right, or both edges.",
  },
  {
    slug: "links",
    title: "Links",
    group: "links",
    description:
      "Attach a URL to a selection. Preview, edit, or remove it without leaving the editor.",
  },
  {
    slug: "images",
    title: "Images",
    group: "images",
    description:
      "Insert a hosted image as a block with alternative text and an optional caption.",
  },
] as const

export const blocks = [
  {
    slug: "simple-editor",
    title: "Simple editor",
    component: "PortableTextSimpleEditor",
    description:
      "A compact toolbar with bold, italic, and links for comments or short descriptions.",
  },
  {
    slug: "document-editor",
    title: "Document editor",
    component: "PortableTextDocumentEditor",
    description:
      "A full editor for long-form writing, with history, headings, marks, lists, alignment, links, and images.",
  },
  {
    slug: "floating-editor",
    title: "Floating toolbar",
    component: "PortableTextFloatingEditor",
    description:
      "Keep the writing area clear. Select text to reveal bold, italic, underline, and link controls.",
  },
  {
    slug: "form-editor",
    title: "Form editor",
    component: "PortableTextFormEditor",
    description:
      "A form field with a label, inline validation, and support for native submit and reset.",
  },
] as const

export type Block = (typeof blocks)[number]["slug"]
export type ComponentSlug = (typeof components)[number]["slug"]
export type Example = ComponentSlug | "schema" | "paragraphs" | "form"
export type Item = Block | (typeof components)[number]["group"]

export function itemName(item: Item, library: Library) {
  return item === "editor" ? item : `${item}-${library}`
}

export function installCommand(
  item: Item,
  library: Library,
  origin: string,
  runner = "pnpm dlx",
) {
  return `${runner} shadcn@latest add ${origin}/r/${itemName(item, library)}.json`
}

export const blocksPage = {
  href: "/blocks",
  slug: "blocks",
  section: "Blocks",
  title: "Editor blocks",
  description:
    "Choose a starting point for your editor. Each block includes a working preview, the source files, and an example you can use in your app.",
} as const

export const blockPages = blocks.map((block) => ({
  ...block,
  href: `/blocks/${block.slug}`,
  section: "Blocks",
}))

export const navGroups = [
  {
    title: "Getting started",
    items: guides.map((g) => ({
      ...g,
      href: g.slug ? `/docs/${g.slug}` : "/docs",
    })),
  },
  {
    title: "Components",
    items: [
      {
        slug: "components",
        href: "/docs/components",
        title: "Overview",
        description: "Browse all editor components by installation group.",
      },
      ...components.map((c) => ({ ...c, href: `/docs/components/${c.slug}` })),
    ],
  },
  {
    title: "Blocks",
    items: [blocksPage, ...blockPages],
  },
]

export const pages = navGroups.flatMap((g) =>
  g.items.map((item) => ({ ...item, section: g.title })),
)
export const docPages = pages.filter((p) => p.href.startsWith("/docs"))
export type DocPage = (typeof pages)[number]
export type PageSection = { id: string; title: string }

export const siteName = "Portable Text for shadcn/ui"
export const homePage = {
  href: "/",
  title: siteName,
  description:
    "Build a composable Portable Text editor in React. Install editable shadcn/ui blocks or assemble your own controls with Base UI, Radix, or React Aria.",
} as const
export const sitePages = [homePage, ...pages]
export type SitePage = (typeof sitePages)[number]

export function pageTitle(page: SitePage) {
  return page.href === "/docs/components" ? "Components" : page.title
}

export function markdownPath(href: string, library: Library = "base") {
  const path = href === "/" ? "/index" : href
  return `${path}.md${libraryQuery(library)}`
}
