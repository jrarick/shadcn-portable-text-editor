import Link from "next/link"
import type { ReactNode } from "react"
import { LiveExample } from "@/components/examples"
import { Snippet } from "@/components/code"
import { InstallCommand } from "@/components/install-command"
import { LibraryName } from "@/components/library"
import { Kbd } from "@/components/ui/kbd"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { type ComponentSlug, type components } from "@/lib/catalog"
import type { Article } from "./article"

type Prop = [name: string, type: string, description: string]
type Reference = {
  component: string
  action: string
  usage: ReactNode
  code: string
  props: Prop[]
  keyboard: [string, string][]
  example: { title: string; content: ReactNode }
}
const controlProps: Prop[] = [
  [
    "label",
    "string",
    "Accessible button name. Defaults to the name of the action.",
  ],
  [
    "children",
    "ReactNode",
    "Replaces the default icon. Keep the label meaningful when changing it.",
  ],
]
const buttonKeys: [string, string][] = [
  ["Tab", "Move into or out of the toolbar."],
  ["← / →", "Move between available controls."],
  ["Space / Enter", "Activate the focused button."],
]
const reference: Record<ComponentSlug, Reference> = {
  editor: {
    component: "PortableTextEditor",
    action:
      "Type a sentence, press Enter, and start another paragraph. This is the smallest working editor.",
    usage: (
      <>
        Use one root for each independent editing session. Put one{" "}
        <code>PortableTextContent</code> inside it and give the surface a
        descriptive accessible name. The root supplies the default renderers and
        the list provider.
      </>
    ),
    code: `import { PortableTextEditor, PortableTextContent } from "../shared/editor"

export function Notes() {
  return (
    <PortableTextEditor>
      <PortableTextContent
        aria-label="Meeting notes"
        placeholder="Add meeting notes..."
      />
    </PortableTextEditor>
  )
}`,
    props: [
      [
        "children",
        "ReactNode",
        "Required. Include the editable surface and any controls.",
      ],
      [
        "initialValue",
        "PortableTextValue",
        "Starting block array. Omit for a blank document. Change the React key to load another document.",
      ],
      [
        "onChange",
        "(value: PortableTextValue) => void",
        "Receives the block array after a mutation. Changes to the selection alone do not call it.",
      ],
      [
        "onInvalidValue",
        "(event: InvalidValueEvent) => void",
        "Reports a document the engine cannot load. Further changes are blocked for that session.",
      ],
      [
        "editorRef",
        "Ref<Editor | null>",
        "Optional reference to the underlying editor instance.",
      ],
      [
        "schemaDefinition",
        "SchemaDefinition",
        "Defaults to the shared schema. Keep the definition stable during a session.",
      ],
      [
        "nodes",
        'PortableTextEditorProps["nodes"]',
        "Replaces the default renderer registrations.",
      ],
      ["className", "string", "Additional classes for the editor frame."],
    ],
    keyboard: [
      [
        "Tab",
        "Focus the editable area when entering from the previous control.",
      ],
      ["Enter", "Start a new block."],
      ["Shift + Enter", "Insert a line break within the current block."],
    ],
    example: {
      title: "Save a draft",
      content: (
        <>
          <p>
            Use <code>onChange</code> for background saves. For a Save button,
            read the latest snapshot with <code>editorRef</code> so the last
            keystroke is included. Read the{" "}
            <Link href="/docs/schema#invalid-values">
              invalid value guidance
            </Link>{" "}
            before accepting older content.
          </p>
          <Snippet
            fileName="draft.tsx"
            source={`"use client"

import { useRef } from "react"
import type { Editor } from "@portabletext/editor"
import { getValue } from "@portabletext/editor/selectors"
import {
  PortableTextContent,
  PortableTextEditor,
  type PortableTextValue,
} from "../shared/editor"

export function Draft({ initial }: { initial: PortableTextValue }) {
  const editor = useRef<Editor | null>(null)

  function save() {
    if (!editor.current) return
    const value = getValue(editor.current.getSnapshot())
    localStorage.setItem("draft", JSON.stringify(value))
  }

  return (
    <>
      <PortableTextEditor initialValue={initial} editorRef={editor}>
        <PortableTextContent aria-label="Draft" />
      </PortableTextEditor>
      <button type="button" onClick={save}>
        Save draft
      </button>
    </>
  )
}`}
          />
          <p>
            For native form submission, see the{" "}
            <Link href="/blocks/form-editor">form block</Link> and the{" "}
            <a href="https://www.portabletext.org/api/selectors/variables/getvalue/">
              getValue selector
            </a>
            .
          </p>
        </>
      ),
    },
  },
  toolbar: {
    component: "PortableTextToolbar",
    action:
      "Try the two controls, then use the arrow keys to move between them.",
    usage: (
      <>
        Place the toolbar inside <code>PortableTextEditor</code> alongside the
        editable surface. Add children in the order you want writers to reach
        them. Use <code>PortableTextToolbarSeparator</code> between sets of
        related actions.
      </>
    ),
    code: `import {
  PortableTextToolbar,
  PortableTextMarkToggle,
  PortableTextHistoryButton,
  PortableTextToolbarSeparator,
} from "../base/toolbar"

export function Formatting() {
  return (
    <PortableTextToolbar label="Comment formatting">
      <PortableTextHistoryButton action="undo" />
      <PortableTextHistoryButton action="redo" />
      <PortableTextToolbarSeparator />
      <PortableTextMarkToggle mark="strong" />
      <PortableTextMarkToggle mark="em" />
    </PortableTextToolbar>
  )
}`,
    props: [
      [
        "children",
        "ReactNode",
        "Required. The controls to render inside this toolbar.",
      ],
      ["label", "string", "Accessible name. Defaults to “Text formatting”."],
      [
        "className",
        "string",
        "Additional classes for the wrapping row. Separators also accept className.",
      ],
    ],
    keyboard: buttonKeys,
    example: {
      title: "Mix text and block controls",
      content: (
        <>
          <p>
            Install <Link href="/docs/components/styles">block formatting</Link>{" "}
            to put a style selector next to the mark buttons. Each group uses
            the same editor selection. See the{" "}
            <a href="https://www.portabletext.org/editor/guides/customize-toolbar/">
              Portable Text toolbar guide
            </a>{" "}
            to build an action from the underlying hooks.
          </p>
          <Snippet
            fileName="formatting.tsx"
            source={`import { PortableTextStyleSelect } from "../base/formatting"
import { PortableTextToolbar, PortableTextMarkToggle } from "../base/toolbar"

export function Formatting() {
  return (
    <PortableTextToolbar>
      <PortableTextStyleSelect />
      <PortableTextMarkToggle mark="strong" />
    </PortableTextToolbar>
  )
}`}
          />
        </>
      ),
    },
  },
  marks: {
    component: "PortableTextMarkToggle",
    action:
      "Select a few words and combine marks. Activate a pressed button again to remove just that mark.",
    usage: (
      <>
        Render one toggle per decorator inside{" "}
        <Link href="/docs/components/toolbar">PortableTextToolbar</Link>. With
        the caret between characters, the toggle changes how the next characters
        are typed. A selection applies the mark to existing text.
      </>
    ),
    code: `import { PortableTextMarkToggle } from "../base/toolbar"

export function TextMarks() {
  return (
    <>
      <PortableTextMarkToggle mark="strong" />
      <PortableTextMarkToggle mark="em" />
      <PortableTextMarkToggle mark="highlight" />
    </>
  )
}`,
    props: [
      [
        "mark",
        "PortableTextMark",
        "Required. Choose strong, em, underline, strike-through, or highlight. The decorator must exist in the schema.",
      ],
      ...controlProps,
    ],
    keyboard: buttonKeys,
    example: {
      title: "Change the button content",
      content: (
        <>
          <p>
            Supply children to replace the icon. Keep the accessible name in{" "}
            <code>label</code> so the button still announces its action.
          </p>
          <Snippet
            source={`<PortableTextMarkToggle mark="strong" label="Bold">
  <strong aria-hidden="true">B</strong>
</PortableTextMarkToggle>`}
          />
          <p>
            To change how marked text looks in the document, update the{" "}
            <Link href="/docs/schema#custom">decorator renderer</Link>.
          </p>
        </>
      ),
    },
  },
  history: {
    component: "PortableTextHistoryButton",
    action:
      "Edit the paragraph. Undo the edit, then redo it. Move the caret and try again.",
    usage: (
      <>
        Add one button for each action to{" "}
        <Link href="/docs/components/toolbar">PortableTextToolbar</Link>.
        Editing history belongs to the enclosing editor. Keep its React key
        stable while typing so earlier changes remain available.
      </>
    ),
    code: `import { PortableTextHistoryButton } from "../base/toolbar"

export function History() {
  return (
    <>
      <PortableTextHistoryButton action="undo" />
      <PortableTextHistoryButton action="redo" />
    </>
  )
}`,
    props: [
      [
        "action",
        '"undo" | "redo"',
        "Required. Choose which direction to move through this session’s history.",
      ],
      ...controlProps,
    ],
    keyboard: buttonKeys,
    example: {
      title: "Start a new document",
      content: (
        <>
          <p>
            When switching between documents, use the document ID as the editor
            key. Each document opens with its own value and a fresh undo stack.
          </p>
          <Snippet
            source={`<PortableTextEditor key={document.id} initialValue={document.body}>
  <PortableTextToolbar>
    <PortableTextHistoryButton action="undo" />
    <PortableTextHistoryButton action="redo" />
  </PortableTextToolbar>
  <PortableTextContent />
</PortableTextEditor>`}
          />
        </>
      ),
    },
  },
  styles: {
    component: "PortableTextStyleSelect",
    action:
      "Place the caret in a paragraph and choose Heading 2 or Blockquote. Switch back to Normal to restore paragraph styling.",
    usage: (
      <>
        Use this selector inside{" "}
        <Link href="/docs/components/toolbar">PortableTextToolbar</Link>. It
        reads styles from the editor schema and shows the supported options. A
        style applies to the whole block, including any marked text inside it.
      </>
    ),
    code: `import { PortableTextStyleSelect } from "../base/formatting"
import { PortableTextToolbar } from "../base/toolbar"

export function BlockStyles() {
  return (
    <PortableTextToolbar>
      <PortableTextStyleSelect />
    </PortableTextToolbar>
  )
}`,
    props: [],
    keyboard: [
      ["Enter / Space", "Open the style menu."],
      ["↑ / ↓", "Move through the available styles."],
      ["Enter", "Apply the highlighted style."],
      ["Escape", "Close the menu without applying a change."],
    ],
    example: {
      title: "Offer fewer heading levels",
      content: (
        <>
          <p>
            Clone the default schema and supply a smaller <code>styles</code>{" "}
            array through the{" "}
            <Link href="/docs/components/editor">editor root</Link>. The
            selector will only offer these entries. Check existing documents
            before removing a style.
          </p>
          <Snippet
            fileName="article-schema.ts"
            source={`import { defineSchema } from "@portabletext/editor"
import { schemaDefinition } from "../shared/schema"

export const articleSchema = defineSchema({
  ...schemaDefinition,
  styles: [{ name: "normal" }, { name: "h2" }, { name: "h3" }],
})`}
          />
        </>
      ),
    },
  },
  lists: {
    component: "PortableTextListToggle",
    action:
      "Place the caret in the second item. Press Tab to nest it, then Shift + Tab to move it back.",
    usage: (
      <>
        Put each toggle in a <code>PortableTextListGroup</code> inside the
        toolbar. The group reads the active list type from the editor. The root
        already supplies the list index provider used to number items.
      </>
    ),
    code: `import {
  PortableTextListGroup,
  PortableTextListToggle,
} from "../base/formatting"

export function Lists() {
  return (
    <PortableTextListGroup>
      <PortableTextListToggle list="bullet" />
      <PortableTextListToggle list="number" />
    </PortableTextListGroup>
  )
}`,
    props: [
      [
        "list",
        '"bullet" | "number"',
        "Required. Choose the list type registered in the schema.",
      ],
      ...controlProps,
    ],
    keyboard: [
      ["Enter", "Continue a list from a nonempty item."],
      ["Tab", "Increase the nesting level inside a list."],
      ["Shift + Tab", "Decrease the nesting level."],
    ],
    example: {
      title: "Use only bullet points",
      content: (
        <>
          <p>
            Leave out the numbered toggle for a shorter toolbar. Existing
            numbered items still render. To change the markers or numbering, see
            the{" "}
            <a href="https://www.portabletext.org/editor/guides/render-lists/">
              Portable Text list rendering guide
            </a>
            .
          </p>
          <Snippet
            source={`<PortableTextListGroup>
  <PortableTextListToggle list="bullet" />
</PortableTextListGroup>`}
          />
        </>
      ),
    },
  },
  alignment: {
    component: "PortableTextAlignmentToggle",
    action:
      "Select both lines and choose center. Place the caret in the second line and choose right to align it separately.",
    usage: (
      <>
        Nest the toggles in <code>PortableTextAlignmentGroup</code> inside the
        toolbar. Each action updates the <code>textAlign</code> field on the
        selected text blocks. Left alignment clears the field, restoring the
        default.
      </>
    ),
    code: `import {
  PortableTextAlignmentGroup,
  PortableTextAlignmentToggle,
} from "../base/formatting"

export function Alignment() {
  return (
    <PortableTextAlignmentGroup>
      <PortableTextAlignmentToggle alignment="left" />
      <PortableTextAlignmentToggle alignment="center" />
      <PortableTextAlignmentToggle alignment="right" />
      <PortableTextAlignmentToggle alignment="justify" />
    </PortableTextAlignmentGroup>
  )
}`,
    props: [
      [
        "alignment",
        "PortableTextAlignment",
        "Required. Choose left, center, right, or justify. A mixed selection has no active option.",
      ],
      ...controlProps,
    ],
    keyboard: buttonKeys,
    example: {
      title: "Read alignment in a renderer",
      content: (
        <>
          <p>
            Keep the <code>textAlign</code> string field in a custom schema. Use{" "}
            <code>getBlockAlignment</code> to resolve its value when rendering
            text blocks. See{" "}
            <a href="https://www.portabletext.org/editor/guides/custom-rendering/">
              custom rendering
            </a>{" "}
            for the role of the editor attributes.
          </p>
          <Snippet
            source={`import { defineTextBlock } from "@portabletext/editor"
import { getBlockAlignment } from "../shared/schema"

export const paragraph = defineTextBlock({
  type: "block",
  render: ({ attributes, children, node }) => (
    <p {...attributes} style={{ textAlign: getBlockAlignment(node) }}>
      {children}
    </p>
  ),
})`}
          />
        </>
      ),
    },
  },
  links: {
    component: "PortableTextLink",
    action:
      "Place the caret in the linked text to preview its destination. Select other text to add a new link.",
    usage: (
      <>
        Place <code>PortableTextLink</code> in the toolbar. It keeps the
        triggering button and popover in one provider. The action becomes
        available when you select text or place the caret in an existing link.
        Saving restores focus to the editor.
      </>
    ),
    code: `import { PortableTextLink } from "../base/links"
import { PortableTextToolbar } from "../base/toolbar"

export function LinkToolbar() {
  return (
    <PortableTextToolbar>
      <PortableTextLink />
    </PortableTextToolbar>
  )
}`,
    props: [],
    keyboard: [
      ["Shift + ← / →", "Extend the text selection."],
      [
        "Enter",
        "Open the link form from the button or save from the URL field.",
      ],
      ["Escape", "Cancel the edit and return focus to the document."],
    ],
    example: {
      title: "Separate the button and popover",
      content: (
        <>
          <p>
            For a <Link href="/blocks/floating-editor">floating toolbar</Link>,
            the popover can outlive the toolbar. Inside the editor, place{" "}
            <code>PortableTextLinkProvider</code> around both parts. The form
            expects an absolute HTTP or HTTPS address without credentials. The
            link annotation stores <code>href</code> and{" "}
            <code>openInNewTab</code>.
          </p>
          <Snippet source={overlayExample("Link")} />
        </>
      ),
    },
  },
  images: {
    component: "PortableTextImage",
    action:
      "Choose Add image and paste a hosted image URL. Add alternative text or a caption, then select the inserted image to edit it.",
    usage: (
      <>
        Place <code>PortableTextImage</code> in the toolbar. The dialog accepts
        an absolute HTTP or HTTPS URL without credentials. Images load directly
        from that URL. Host or upload the file before inserting it.
      </>
    ),
    code: `import { PortableTextImage } from "../base/images"
import { PortableTextToolbar } from "../base/toolbar"

export function ImageToolbar() {
  return (
    <PortableTextToolbar>
      <PortableTextImage />
    </PortableTextToolbar>
  )
}`,
    props: [],
    keyboard: [
      ["Enter", "Open the image dialog from the toolbar button."],
      [
        "Tab",
        "From a selected image, move to Edit image. In the dialog, move between fields and actions.",
      ],
      [
        "Escape",
        "Close the dialog without saving and return focus to the editor.",
      ],
    ],
    example: {
      title: "Place the image actions separately",
      content: (
        <>
          <p>
            Use a shared provider when the trigger and popover live in different
            parts of the layout. The <code>image</code> block stores{" "}
            <code>src</code>, <code>alt</code>, and <code>caption</code>. Keep
            the renderer and these fields in sync when building{" "}
            <a href="https://www.portabletext.org/editor/guides/custom-blocks/">
              custom blocks
            </a>
            .
          </p>
          <Snippet source={overlayExample("Image")} />
        </>
      ),
    },
  },
}
function overlayExample(kind: "Link" | "Image") {
  const name = "PortableText" + kind
  const file = kind.toLowerCase() + "s"
  return `import { PortableTextEditor, PortableTextContent } from "../shared/editor"
import { ${name}Provider } from "../shared/${file}"
import { PortableTextToolbar } from "../base/toolbar"
import {
  ${name}Button,
  ${name}Popover,
} from "../base/${file}"

export function MyEditor() {
  return (
    <PortableTextEditor>
      <${name}Provider>
        <PortableTextToolbar>
          <${name}Button />
        </PortableTextToolbar>
        <PortableTextContent />
        <${name}Popover />
      </${name}Provider>
    </PortableTextEditor>
  )
}`
}

export function PropsTable({ rows }: { rows: Prop[] }) {
  return (
    <div className="docs-copy min-w-0 overflow-hidden rounded-xl border">
      <Table
        tabIndex={0}
        aria-label="Component props"
        className="focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <TableHeader>
          <TableRow>
            <TableHead className="pl-3">Prop</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Behavior</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(([name, type, description]) => (
            <TableRow key={name}>
              <TableCell className="py-3 pl-3 align-top">
                <code>{name}</code>
              </TableCell>
              <TableCell className="min-w-28 py-3 align-top font-mono text-xs leading-5 whitespace-normal text-muted-foreground">
                {type}
              </TableCell>
              <TableCell className="min-w-48 py-3 pr-3 align-top leading-5 whitespace-normal">
                {description}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function api(slug: ComponentSlug, { component, props }: Reference) {
  return (
    <>
      <h3 className="font-mono text-base! wrap-anywhere">{component}</h3>
      {props.length ? (
        <PropsTable rows={props} />
      ) : (
        <p>
          This component takes no props. It reads the current selection and
          schema from <code>PortableTextEditor</code>.
        </p>
      )}
      {slug === "editor" && (
        <>
          <h3 className="font-mono text-base!">PortableTextContent</h3>
          <p>
            The editable surface forwards <code>PortableTextEditableProps</code>{" "}
            to the underlying editor. Use these props for common adjustments.
          </p>
          <PropsTable
            rows={[
              ["placeholder", "string", "Defaults to “Start writing...”."],
              [
                "aria-label",
                "string",
                "Defaults to “Portable Text editor”. Use a distinct label for each field.",
              ],
              [
                "className",
                "string",
                "Classes for the editable region, including the minimum height.",
              ],
              [
                "spellCheck",
                "boolean",
                "Browser spell checking is enabled by default.",
              ],
            ]}
          />
        </>
      )}
      {(slug === "lists" || slug === "alignment") && (
        <p>
          The enclosing <code>{component.replace("Toggle", "Group")}</code>{" "}
          takes <code>children</code>. It supplies the active value to its
          toggles.
        </p>
      )}
      {(slug === "links" || slug === "images") && (
        <p>
          For a custom layout, <code>{component}Provider</code> accepts{" "}
          <code>children</code>. Place <code>{component}Button</code> and{" "}
          <code>{component}Popover</code> inside it. Both controls take no
          props.
        </p>
      )}
    </>
  )
}

export function componentArticle(entry: (typeof components)[number]): Article {
  const { slug, group } = entry
  const info = reference[slug]
  const label = {
    toolbar: "toolbar and text formatting",
    "block-formatting": "block formatting",
    links: "links",
    images: "images",
    editor: "editor",
  }[group]
  return {
    intro: (
      <div className="flex min-w-0 flex-col gap-3">
        <LiveExample name={slug} />
        <p className="text-sm leading-6 text-muted-foreground">{info.action}</p>
      </div>
    ),
    sections: [
      {
        id: "installation",
        title: "Installation",
        content: (
          <>
            <p>
              {group === "editor" ? (
                <>
                  Install the shared core in a{" "}
                  <Link href="/docs/installation">
                    configured shadcn project
                  </Link>
                  . The same files work with all three UI libraries.
                </>
              ) : (
                <>
                  Install the {label} group for <LibraryName />. It includes the
                  editor core{group !== "toolbar" && " and toolbar"}. Check your{" "}
                  <Link href="/docs/installation#library">
                    project’s UI library
                  </Link>{" "}
                  before running the command.
                </>
              )}
            </p>
            <InstallCommand item={group} />
          </>
        ),
      },
      {
        id: "usage",
        title: "Usage",
        content: (
          <>
            <p>{info.usage}</p>
            <Snippet
              source={'"use client"\n\n' + info.code}
              fileName={slug + ".tsx"}
            />
          </>
        ),
      },
      {
        id: "examples",
        title: "Examples",
        content: (
          <>
            <h3>{info.example.title}</h3>
            {info.example.content}
          </>
        ),
      },
      { id: "api", title: "API reference", content: api(slug, info) },
      {
        id: "keyboard",
        title: "Keyboard",
        content: (
          <ul className="list-none! gap-3! pl-0! text-sm">
            {info.keyboard.map(([key, action]) => (
              <li key={key} className="flex items-baseline gap-4 leading-6">
                <Kbd className="min-w-24 shrink-0 border px-1.5 font-medium text-foreground">
                  {key}
                </Kbd>
                <span>{action}</span>
              </li>
            ))}
          </ul>
        ),
      },
    ],
  }
}
