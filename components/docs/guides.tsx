import Link from "next/link"
import { ArrowRightIcon, BlocksIcon, PanelsTopLeftIcon } from "lucide-react"
import {
  components,
  type Example,
  type Item,
  type ComponentSlug,
} from "@/lib/catalog"
import { LiveExample } from "@/components/examples"
import { ExamplePanel } from "@/components/example"
import { InstallCommand } from "@/components/install-command"
import { LibraryName } from "@/components/library"
import { Snippet } from "@/components/code"
import { Note, type Article, type ArticleSection } from "./article"
import { agents } from "./agents"

const introduction: Article = {
  intro: (
    <div className="grid gap-3 sm:grid-cols-2">
      {[
        {
          href: "/blocks",
          icon: BlocksIcon,
          title: "Install a block",
          text: "Pick a working editor for a comment, article, text selection, or form.",
        },
        {
          href: "/docs/composition",
          icon: PanelsTopLeftIcon,
          title: "Build an editor",
          text: "Start with a text area and add the controls your writers need.",
        },
      ].map(({ href, icon: Icon, title, text }) => (
        <Link
          key={href}
          href={href}
          className="group flex flex-col gap-3 rounded-xl border p-5 transition-colors hover:bg-muted/50"
        >
          <Icon aria-hidden="true" className="size-5" />
          <h2 className="flex items-center gap-1.5 font-medium">
            {title} <ArrowRightIcon className="size-4" aria-hidden="true" />
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">{text}</p>
        </Link>
      ))}
    </div>
  ),
  sections: [
    {
      id: "how-it-works",
      title: "How it works",
      content: (
        <>
          <p>
            The shadcn CLI copies React and TypeScript files into your project.
            You can change the toolbar, edit the styles, and use your own
            components. The installed editor works in a standalone React app and
            in a Next.js client component.
          </p>
          <p>
            The{" "}
            <a href="https://www.portabletext.org/editor/">
              Portable Text Editor
            </a>{" "}
            handles editing, selection, and history. This registry supplies the
            controls, renderers, and a starting schema. The value is an array of
            Portable Text blocks that you can store with your content.
          </p>
          <p>
            Working with a coding agent? Use <strong>Copy page</strong> to share
            the Markdown for your UI library, or follow the{" "}
            <Link href="/docs/agents">agent guide</Link> to connect the registry
            to your tools.
          </p>
        </>
      ),
    },
    {
      id: "try-it",
      title: "Try it",
      content: (
        <>
          <p>
            Select a word to make it bold, then open Code to see the entire
            composition. Your edits stay in the preview while you read the
            source.
          </p>
          <LiveExample name="toolbar" />
        </>
      ),
    },
    {
      id: "choose-a-library",
      title: "Choose a UI library",
      content: (
        <>
          <p>
            Choose Base UI, Radix, or React Aria in the header. Match the
            library in your shadcn project. Your choice updates previews,
            imports, and commands across the site. Changing it starts a fresh
            editing session.
          </p>
          <p>
            Each version uses the same{" "}
            <Link href="/docs/schema">document schema</Link>. A short comment
            editor can display a heading or an image from the document editor
            even if you leave those controls out of its toolbar.
          </p>
        </>
      ),
    },
    {
      id: "next-steps",
      title: "Where to go next",
      content: (
        <ul>
          <li>
            <Link href="/docs/installation">Install the editor</Link> in a new
            or existing project.
          </li>
          <li>
            <Link href="/docs/components">Browse the components</Link> for
            props, keyboard behavior, and examples.
          </li>
          <li>
            <Link href="/">Open the playground</Link> to see how edits change
            the Portable Text value.
          </li>
        </ul>
      ),
    },
  ],
}

const installation: Article = {
  sections: [
    {
      id: "project",
      title: "Prepare your project",
      content: (
        <>
          <p>
            Start with a TypeScript project using React 19.2.8 or a newer React
            19 release, Tailwind CSS v4, and shadcn/ui. If you already have a{" "}
            <code>components.json</code> file, skip initialization. For a new
            app, follow the{" "}
            <a href="https://ui.shadcn.com/docs/installation">
              shadcn installation guide
            </a>{" "}
            for your framework.
          </p>
          <p>
            For example, create a Vite app with <LibraryName /> from an empty
            parent directory.
          </p>
          <Snippet
            fileName="Terminal"
            language="bash"
            source={
              "pnpm dlx shadcn@latest init --template vite --base {base} --preset nova --no-monorepo --name my-editor\ncd my-editor"
            }
          />
        </>
      ),
    },
    {
      id: "library",
      title: "Match your UI library",
      content: (
        <>
          <p>
            Check the <code>style</code> in <code>components.json</code>. For
            example, <code>base-nova</code> uses Base UI,{" "}
            <code>radix-nova</code> uses Radix, and <code>aria-nova</code> uses
            React Aria. Use the header menu to match your project.
          </p>
          <p>
            The current examples use{" "}
            <strong>
              <LibraryName />
            </strong>
            . A matching style would be{" "}
            <code>
              <LibraryName styleName />
            </code>
            . Mixing library variants can break how controls handle focus and
            selection.
          </p>
        </>
      ),
    },
    {
      id: "install",
      title: "Install the core",
      content: (
        <>
          <p>
            Run this command at the root of your application. The core contains
            the editor provider, editable surface, schema, and renderers. It
            works with all three libraries.
          </p>
          <InstallCommand item="editor" />
          <p>
            The CLI places the source under your components alias in{" "}
            <code>portable-text/shared</code>. The examples use the default{" "}
            <code>@/components</code> path. Adjust your imports if your project
            uses a custom alias.
          </p>
        </>
      ),
    },
    {
      id: "render",
      title: "Render the editor",
      content: (
        <>
          <p>
            Copy the example into <code>editor.tsx</code> and render{" "}
            <code>&lt;EditorExample /&gt;</code> in a page. Put the editor
            inside a client component when using React Server Components.
          </p>
          <LiveExample name="editor" />
          <p>
            Type a line and press Enter. A new paragraph should appear without
            adding any more providers. The starter component accepts an optional
            array of Portable Text blocks through <code>initialValue</code>.
          </p>
        </>
      ),
    },
    {
      id: "add-controls",
      title: "Add controls",
      content: (
        <>
          <p>
            Continue with <Link href="/docs/composition">Build an editor</Link>{" "}
            to add controls individually, or install a{" "}
            <Link href="/blocks">prebuilt block</Link> to get the entire
            composition and its dependencies in one command.
          </p>
          <Note title="Keep your changes">
            Feature groups share files. When the CLI asks whether to overwrite
            an existing file, keep your local version if you customized it.
            Compare the source in Code before replacing a component.
          </Note>
        </>
      ),
    },
  ],
}

const steps: {
  name: Example
  title: string
  item: Item
  explanation: React.ReactNode
  tryIt: string
}[] = [
  {
    name: "editor",
    title: "Create an editable paragraph",
    item: "editor",
    explanation: (
      <>
        Render <code>PortableTextContent</code> inside{" "}
        <code>PortableTextEditor</code>. The root owns one editing session and
        supplies the schema, node renderers, and list numbering.
      </>
    ),
    tryIt: "Type a few words and press Enter to start a new block.",
  },
  {
    name: "toolbar",
    title: "Add bold and italic",
    item: "toolbar",
    explanation: (
      <>
        Place <code>PortableTextToolbar</code> above the content in the same
        editor. Each <code>PortableTextMarkToggle</code> takes a decorator name.
        Use <code>strong</code> for bold and <code>em</code> for italic.
      </>
    ),
    tryIt:
      "Select a word, press Bold, then try Italic on the same word. Both marks can be active.",
  },
  {
    name: "links",
    title: "Attach a link",
    item: "links",
    explanation: (
      <>
        Add <code>PortableTextLink</code> inside the toolbar. It connects a
        button and popover to the current selection. At this point you have the
        controls in the <Link href="/blocks/simple-editor">simple editor</Link>.
      </>
    ),
    tryIt:
      "Select unlinked text and choose Add link. Save an HTTPS address, then place the caret in the linked text to see its destination.",
  },
  {
    name: "paragraphs",
    title: "Format whole paragraphs",
    item: "block-formatting",
    explanation: (
      <>
        Put <code>PortableTextStyleSelect</code> at the start of the toolbar.
        Add a <code>PortableTextListGroup</code> with one toggle for each
        supported list. Use a separator between related sets of controls.
      </>
    ),
    tryIt:
      "Change the first line to a heading. Turn the next paragraph into a numbered list and press Enter to continue it.",
  },
]

const composition: Article = {
  intro: (
    <Note title="Before you start">
      Complete the <Link href="/docs/installation">project setup</Link>. Each
      step includes a full replacement for the previous example in Code. Skip an
      install command if you already added that group.
    </Note>
  ),
  sections: [
    ...steps.map(({ name, title, item, explanation, tryIt }, index) => ({
      id: name,
      title: `${index + 1}. ${title}`,
      content: (
        <>
          <p>{explanation}</p>
          <InstallCommand item={item} />
          <LiveExample name={name} />
          <p>
            <strong>Try it.</strong> {tryIt}
          </p>
        </>
      ),
    })),
    {
      id: "document",
      title: "5. Finish the document editor",
      content: (
        <>
          <p>
            Install the images group and place <code>PortableTextImage</code>{" "}
            beside the link control. The group adds the URL dialog and image
            actions. The toolbar and block formatting groups already include
            history, the remaining marks, and alignment controls.
          </p>
          <InstallCommand item="images" />
          <p>
            Save the source below as <code>document-editor.tsx</code> in the
            same folder as <code>toolbar.tsx</code>. In a new project, use the
            following command to install the complete block in one step.
          </p>
          <ExamplePanel name="document-editor" block />
          <p>
            <strong>Try it.</strong> Add a hosted image and caption. Select the
            image again to edit it, then undo the last change.
          </p>
        </>
      ),
    },
    {
      id: "changes",
      title: "6. Read the value",
      content: (
        <>
          <p>
            Pass existing blocks to <code>initialValue</code> and receive new
            block arrays through <code>onChange</code>. The editor keeps its own
            selection and undo history. A new React key starts a new session
            when the document changes.
          </p>
          <Snippet
            fileName="article.tsx"
            source={`"use client"

import { PortableTextDocumentEditor } from "../blocks/document-editor"
import type { PortableTextValue } from "../shared/editor"

export function Article({
  id, body, saveDraft,
}: {
  id: string
  body: PortableTextValue
  saveDraft: (value: PortableTextValue) => void
}) {
  return (
    <PortableTextDocumentEditor
      key={id}
      initialValue={body}
      onChange={saveDraft}
      contentProps={{ "aria-label": "Article body" }}
    />
  )
}`}
          />
          <p>
            For immediate submission, use the{" "}
            <Link href="/blocks/form-editor">form editor</Link>. It reads the
            editor snapshot on submit, even if the most recent change callback
            is still pending.
          </p>
        </>
      ),
    },
  ],
}

const schema: Article = {
  sections: [
    {
      id: "defaults",
      title: "What the default schema accepts",
      content: (
        <>
          <p>
            All editors start with the same <code>schemaDefinition</code> in{" "}
            <code>shared/schema.ts</code>. The default <code>nodes</code> in{" "}
            <code>shared/renderers.tsx</code> describe how to display each type.
          </p>
          <ul>
            <li>
              Text blocks support normal paragraphs, <code>h1</code> through{" "}
              <code>h6</code>, <code>blockquote</code>, numbered and bulleted
              lists, and a <code>textAlign</code> field.
            </li>
            <li>
              Spans carry <code>strong</code>, <code>em</code>,{" "}
              <code>underline</code>, <code>strike-through</code>, and{" "}
              <code>highlight</code> decorators. Links store <code>href</code>{" "}
              and <code>openInNewTab</code> in an annotation.
            </li>
            <li>
              An <code>image</code> is a block object with <code>src</code>,{" "}
              <code>alt</code>, and <code>caption</code>. The editor accepts
              hosted HTTP and HTTPS URLs.
            </li>
          </ul>
          <p>
            See the{" "}
            <a href="https://www.portabletext.org/editor/concepts/portabletext/">
              Portable Text schema guide
            </a>{" "}
            for the underlying document model.
          </p>
        </>
      ),
    },
    {
      id: "toolbar",
      title: "Choose controls independently",
      content: (
        <>
          <p>
            Remove a control when writers only need a smaller toolbar. For
            example, the simple editor displays images already in a document
            while offering only bold, italic, and links. Editing the text below
            an image preserves the image.
          </p>
          <Note title="Hiding a button leaves the schema unchanged">
            Keyboard shortcuts and pasted content can still create supported
            formatting. Restrict the schema when a field must reject a content
            type. Check how the editor{" "}
            <a href="https://www.portabletext.org/editor/concepts/clipboard/">
              handles the clipboard
            </a>{" "}
            and validate stored values in your application.
          </Note>
        </>
      ),
    },
    {
      id: "custom",
      title: "Use a custom schema",
      content: (
        <>
          <p>
            This summary field accepts normal paragraphs and bold text. Install
            the toolbar group, define the allowed types, and pass a matching
            renderer through <code>nodes</code>. Keep both definitions outside
            the React component so they stay stable between renders.
          </p>
          <InstallCommand item="toolbar" />
          <LiveExample name="schema" />
          <p>
            Only include controls for types you declared. A link button requires
            a <code>link</code> annotation. An image button requires the
            matching <code>image</code> block and its fields. For new types,
            follow{" "}
            <a href="https://www.portabletext.org/editor/guides/custom-rendering/">
              custom rendering
            </a>{" "}
            and{" "}
            <a href="https://www.portabletext.org/editor/guides/custom-blocks/">
              custom blocks
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "invalid-values",
      title: "Handle incompatible documents",
      content: (
        <>
          <p>
            Test stored values against the new schema before changing it. If the
            engine reports an{" "}
            <a href="https://www.portabletext.org/api/editor/type-aliases/editoremittedevent/">
              invalid value event
            </a>
            , the root displays a warning and stops forwarding mutations. Use{" "}
            <code>onInvalidValue</code> to flag the document for review.
          </p>
          <p>
            Keep the original value until the mismatch is resolved. Open the
            compatible version with a new React key. When changing renderers,
            test a document with an image between two paragraphs, edit the last
            paragraph, and reopen it in the document editor.
          </p>
        </>
      ),
    },
  ],
}

const families: { id: string; title: string; slugs: ComponentSlug[] }[] = [
  { id: "core", title: "Core", slugs: ["editor"] },
  {
    id: "text",
    title: "Toolbar and text formatting",
    slugs: ["toolbar", "marks", "history"],
  },
  {
    id: "blocks",
    title: "Block formatting",
    slugs: ["styles", "lists", "alignment"],
  },
  { id: "links", title: "Links", slugs: ["links"] },
  { id: "images", title: "Images", slugs: ["images"] },
]
const overview: Article = {
  intro: (
    <Note title="Install by group">
      Each component page includes the command for its group. Every group brings
      the core and any controls it relies on. Pick a{" "}
      <Link href="/blocks">block</Link> if you prefer a complete editor.
    </Note>
  ),
  sections: families.map(({ id, title, slugs }): ArticleSection => ({
    id,
    title,
    content: (
      <div className="divide-y rounded-xl border">
        {components
          .filter((item) => slugs.includes(item.slug))
          .map((item) => (
            <Link
              key={item.slug}
              href={`/docs/components/${item.slug}`}
              className="flex items-center justify-between gap-4 px-5 py-4 transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-muted/50"
            >
              <div>
                <h3 className="font-medium">{item.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </div>
              <ArrowRightIcon
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            </Link>
          ))}
      </div>
    ),
  })),
}
export const guideArticles = {
  "": introduction,
  installation,
  composition,
  schema,
  agents,
  components: overview,
}
