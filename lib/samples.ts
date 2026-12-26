import type { PortableTextTextBlock } from "@portabletext/editor"
import type { Block, Example } from "@/lib/catalog"

type Text = string | [text: string, mark: string]
function paragraph(
  key: string,
  text: Text[],
  options: Partial<PortableTextTextBlock> = {},
): PortableTextTextBlock {
  return {
    _type: "block",
    _key: key,
    style: "normal",
    children: text.map((part, index) => ({
      _type: "span",
      _key: key + index,
      text: typeof part === "string" ? part : part[0],
      marks: typeof part === "string" ? [] : [part[1]],
    })),
    markDefs: [],
    ...options,
  }
}

export const documentSample = [
  paragraph("title", ["A weekend in Kyoto"], { style: "h2" }),
  paragraph("intro", [
    "We started at ",
    ["Nishiki Market", "strong"],
    " just as the shops opened. A handwritten sign promised the best ",
    ["matcha", "highlight"],
    " in town.",
  ]),
  paragraph("list1", ["Walk the canals of Gion"], {
    listItem: "bullet",
    level: 1,
  }),
  paragraph("list2", ["Find a quiet table by the river"], {
    listItem: "bullet",
    level: 1,
  }),
  paragraph("list3", ["Take the last train home"], {
    listItem: "bullet",
    level: 1,
  }),
  paragraph(
    "quote",
    ["The best part of the trip was the hour we left unplanned."],
    { style: "blockquote" },
  ),
]

const suggestions: Partial<Record<Example | Block, PortableTextTextBlock[]>> = {
  "simple-editor": [
    paragraph("note", [
      "Could we move the ",
      ["design review", "strong"],
      " to Thursday?",
    ]),
  ],
  "document-editor": documentSample,
  "floating-editor": [
    paragraph("selection", [
      "Select a few words in this paragraph to format them or add a link. The toolbar follows your selection as you write.",
    ]),
  ],
  toolbar: [paragraph("toolbar", ["Select a word and try bold or italic."])],
  history: [
    paragraph("history", ["Replace this sentence, then undo your change."]),
  ],
  marks: [
    paragraph("marks", [
      "Try ",
      ["bold", "strong"],
      ", ",
      ["italic", "em"],
      ", or ",
      ["highlighted", "highlight"],
      " text in the same paragraph.",
    ]),
  ],
  styles: [
    paragraph("heading", ["Field notes"], { style: "h2" }),
    paragraph("paragraph", [
      "Place the cursor here and choose a different block style.",
    ]),
  ],
  lists: [
    paragraph("task1", ["Pack a notebook"], { listItem: "number", level: 1 }),
    paragraph("task2", ["Choose a walking route"], {
      listItem: "number",
      level: 1,
    }),
    paragraph("task3", ["Mark a stop for lunch"], {
      listItem: "number",
      level: 2,
    }),
  ],
  alignment: [
    paragraph("align", ["An invitation"], { style: "h3" }),
    paragraph("when", ["Saturday at noon"]),
  ],
  links: [
    paragraph(
      "link",
      [
        "Visit the ",
        ["Portable Text website", "link1"],
        " or select some text to add a link.",
      ],
      {
        markDefs: [
          {
            _type: "link",
            _key: "link1",
            href: "https://www.portabletext.org/",
            openInNewTab: true,
          },
        ],
      },
    ),
  ],
  images: [paragraph("image", ["Add a photograph below this paragraph."])],
  paragraphs: [
    paragraph("story", ["A small adventure"], { style: "h2" }),
    paragraph("start", ["Start a new paragraph here."]),
  ],
  schema: [
    paragraph("summary", [
      "This summary supports ",
      ["bold", "strong"],
      " text.",
    ]),
  ],
}

export function sample(name: Example | Block) {
  return suggestions[name]
}
