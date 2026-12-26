import {
  readFile,
  readdir,
  mkdir,
  writeFile,
  rm,
  mkdtemp,
} from "node:fs/promises"
import { basename, dirname, join } from "node:path"
import { tmpdir } from "node:os"
import { execFileSync } from "node:child_process"
import assert from "node:assert/strict"
import ts from "typescript"
import { registrySchema, registryItemSchema } from "shadcn/schema"
import { generatePreviews } from "./previews.mjs"
import {
  forLibrary,
  adapters,
  libraryQuery,
  registrySource,
} from "../lib/registry.mjs"
import { configuredOrigin } from "../lib/origin.mjs"

const check = process.argv.includes("--check")
await generatePreviews(check)
const { dependencies } = JSON.parse(await readFile("package.json", "utf8"))
const cssVars = {
  theme: {
    "color-highlight": "var(--highlight)",
    "color-highlight-foreground": "var(--highlight-foreground)",
  },
  light: {
    highlight: "oklch(0.92 0.13 95)",
    "highlight-foreground": "oklch(0.205 0 0)",
  },
  dark: {
    highlight: "oklch(0.42 0.08 95)",
    "highlight-foreground": "oklch(0.985 0 0)",
  },
}

// Follow actual imports so a standalone item works on any host, including local
// development. Installing a second item reuses identical shadcn file targets.
async function item(name, title, description, library, entry) {
  const block = entry.startsWith("blocks/")
  const files = new Map()
  const primitives = new Set()
  const packages = new Set()
  const adapter = adapters[library]
  async function visit(path) {
    if (files.has(path)) return
    const dir = dirname(path) === "registry/shared" ? "shared" : library
    assert(
      dir &&
        (path.startsWith(`registry/${dir}/`) ||
          path.startsWith("registry/blocks/")),
      path,
    )
    files.set(path, {
      path,
      type: "registry:component",
      target: `@components/portable-text/${dir}/${basename(path)}`,
    })
    const raw = await readFile(path, "utf8")
    const source = path.startsWith("registry/blocks/")
      ? forLibrary(raw, library)
      : raw
    for (const { fileName } of ts.preProcessFile(source).importedFiles) {
      if (fileName.startsWith(".")) {
        const base = join(dirname(path), fileName)
        const entries = await readdir(dirname(base))
        await visit(
          base + (entries.includes(basename(base) + ".ts") ? ".ts" : ".tsx"),
        )
      } else if (fileName.startsWith("@/components/preview-ui/")) {
        assert(fileName.startsWith(`@/components/preview-ui/${adapter.style}/`))
        primitives.add(basename(fileName))
      } else if (fileName !== "react" && fileName !== "react-dom") {
        const pkg = fileName
          .split("/")
          .slice(0, fileName.startsWith("@") ? 2 : 1)
          .join("/")
        assert(dependencies[pkg], `Unknown dependency: ${pkg}`)
        packages.add(pkg)
      }
    }
  }

  await visit(`registry/${entry}`)
  await visit("registry/shared/editor.tsx")
  if (adapter) {
    await visit(`registry/${library}/toolbar.tsx`)
    packages.add("class-variance-authority")
    assert(packages.has(adapter.dependency))
  }

  const topic = name === "block-formatting" ? "styles" : name
  const documentation = block
    ? `/blocks/${name}.md${libraryQuery(library)}`
    : `/docs/components/${topic}.md${libraryQuery(library)}`
  return {
    name: adapter ? `${name}-${library}` : name,
    type: block ? "registry:block" : "registry:component",
    title: adapter ? `${title} (${adapter.label})` : title,
    description,
    dependencies: [...packages]
      .sort()
      .map((pkg) => `${pkg}@${dependencies[pkg]}`),
    registryDependencies: [...primitives].sort(),
    files: [...files.values()],
    cssVars,
    docs: `${adapter ? "Use a matching " + adapter.label + " shadcn project. " : ""}Import from ${files
      .values()
      .next()
      .value.target.replace("@components", "@/components")
      .replace(/\.tsx?$/, "")}.`,
    meta: {
      primitiveLibrary: library,
      [block ? "block" : "group"]: name,
      documentation,
    },
  }
}

const groups = [
  [
    "toolbar",
    "Toolbar and text formatting",
    "Compose a toolbar with marks, undo, and redo.",
    "toolbar",
  ],
  [
    "block-formatting",
    "Block formatting",
    "Style, align, and organize paragraphs into lists.",
    "formatting",
  ],
  [
    "links",
    "Links",
    "Add, preview, edit, and remove link annotations.",
    "links",
  ],
  [
    "images",
    "Images",
    "Insert and edit hosted images with alt text and captions.",
    "images",
  ],
]
const blocks = [
  [
    "simple-editor",
    "Simple editor",
    "Bold, italic, and links for short messages.",
  ],
  [
    "document-editor",
    "Document editor",
    "History, text styles, marks, nested lists, alignment, links, and images.",
  ],
  [
    "floating-editor",
    "Floating toolbar",
    "Format selected text in a floating toolbar.",
  ],
  [
    "form-editor",
    "Form editor",
    "A labeled field with validation, native form submission, and reset.",
  ],
]
const items = [
  await item(
    "editor",
    "Editor",
    "The editor root, editable surface, schema, and renderers.",
    null,
    "shared/editor.tsx",
  ),
]
for (const library of Object.keys(adapters)) {
  for (const [name, title, description, file] of groups) {
    items.push(
      await item(name, title, description, library, `${library}/${file}.tsx`),
    )
  }
  for (const [name, title, description] of blocks) {
    items.push(
      await item(name, title, description, library, `blocks/${name}.tsx`),
    )
  }
}

const manifest = registrySchema.parse({
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "portable-text-editor",
  homepage: "/",
  items,
})
const manifestText = JSON.stringify(manifest, null, 2) + "\n"
if (check)
  assert.equal(
    await readFile("registry.json", "utf8"),
    manifestText,
    "Registry manifest drifted. Run pnpm registry:build.",
  )
else await writeFile("registry.json", manifestText)
const output = check
  ? await mkdtemp(join(tmpdir(), "pte-registry-check-"))
  : "public/r"
await mkdir(output, { recursive: true })

try {
  execFileSync(
    "pnpm",
    ["exec", "shadcn", "build", "registry.json", "--output", output],
    { stdio: "inherit" },
  )
  for (const item of items) {
    const path = join(output, `${item.name}.json`)
    const built = JSON.parse(await readFile(path, "utf8"))
    for (const file of built.files) {
      file.content = registrySource(
        file.content,
        item.meta.primitiveLibrary,
        file.path.startsWith("registry/blocks/"),
      )
      assert(!file.content.includes("preview-ui"))
      assert(!/from ["']next\/|@next\/next\//.test(file.content))
    }
    registryItemSchema.parse(built)
    await writeFile(path, JSON.stringify(built, null, 2) + "\n")
  }
  const catalog = {
    ...manifest,
    homepage: configuredOrigin() ?? "/",
  }
  await writeFile(
    join(output, "registry.json"),
    JSON.stringify(catalog, null, 2) + "\n",
  )
  if (check) {
    const files = await readdir(output)
    assert.deepEqual((await readdir("public/r")).sort(), files.sort())
    for (const file of files) {
      assert.equal(
        await readFile(join(output, file), "utf8"),
        await readFile(join("public/r", file), "utf8"),
        `Registry output drifted: ${file}`,
      )
    }
    console.log(
      `Verified ${items.length} registry items and matching previews.`,
    )
  }
} finally {
  if (check) await rm(output, { recursive: true, force: true })
}
