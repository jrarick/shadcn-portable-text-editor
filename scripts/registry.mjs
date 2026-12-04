import {
  readFile,
  readdir,
  mkdir,
  writeFile,
  rm,
  mkdtemp,
} from "node:fs/promises"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { execFileSync } from "node:child_process"
import assert from "node:assert/strict"
import { registrySchema, registryItemSchema } from "shadcn/schema"

const variants = {
  base: "@base-ui/react",
  radix: "radix-ui",
  "react-aria": "react-aria-components",
}
const primitives = [
  "button",
  "select",
  "toggle",
  "toggle-group",
  "popover",
  "dialog",
  "checkbox",
  "field",
  "input",
  "separator",
]
const packageJson = JSON.parse(await readFile("package.json", "utf8"))
const shared = (await readdir("registry/shared"))
  .filter((name) => /\.tsx?$/.test(name))
  .sort()
const items = await Promise.all(
  Object.entries(variants).map(async ([variant, primitivePackage]) => {
    const local = (await readdir(`registry/${variant}`))
      .filter((name) => /\.tsx?$/.test(name))
      .sort()
    return {
      name: `document-editor-${variant}`,
      type: "registry:block",
      title: `Document editor (${variant === "base" ? "Base UI" : variant === "radix" ? "Radix" : "React Aria"})`,
      description:
        "A complete Portable Text editor with formatting, history, nested lists, alignment, links, and images.",
      dependencies: [
        "@portabletext/editor",
        "@portabletext/toolbar",
        "@portabletext/plugin-list-index",
        "zod",
        "cn",
        "class-variance-authority",
        "lucide-react",
        primitivePackage,
      ].map((name) => `${name}@${packageJson.dependencies[name]}`),
      registryDependencies: primitives,
      files: [
        ...shared.map((name) => ({
          path: `registry/shared/${name}`,
          type: "registry:component",
          target: `@components/portable-text/shared/${name}`,
        })),
        ...local.map((name) => ({
          path: `registry/${variant}/${name}`,
          type: "registry:component",
          target: `@components/portable-text/${variant}/${name}`,
        })),
      ],
      cssVars: {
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
      },
      docs: `Requires a matching ${variant} shadcn project. Import PortableTextDocumentEditor from your components/portable-text/${variant}/document-editor. initialValue initializes a session; onChange emits Portable Text blocks.`,
      meta: { primitiveLibrary: variant, block: "document-editor" },
    }
  }),
)
const manifest = registrySchema.parse({
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "portable-text-editor",
  homepage: "http://localhost:3000",
  items,
})
const check = process.argv.includes("--check")
const manifestText = JSON.stringify(manifest, null, 2) + "\n"
if (check)
  assert.equal(
    await readFile("registry.json", "utf8"),
    manifestText,
    "Registry manifest drifted; run pnpm registry:build",
  )
else await writeFile("registry.json", manifestText)
const output = check
  ? await mkdtemp(join(tmpdir(), "pte-registry-check-"))
  : "public/r"
await mkdir(output, { recursive: true })
execFileSync(
  "pnpm",
  ["exec", "shadcn", "build", "registry.json", "--output", output],
  { stdio: "inherit" },
)
for (const item of items) {
  const path = join(output, `${item.name}.json`)
  const built = JSON.parse(await readFile(path, "utf8"))
  for (const file of built.files) {
    file.content = file.content.replace(
      /@\/components\/preview-ui\/(base|radix|aria)\//g,
      "@/components/ui/",
    )
    assert(!file.content.includes("preview-ui"))
    assert(!/from ["']next\//.test(file.content))
  }
  registryItemSchema.parse(built)
  await writeFile(path, JSON.stringify(built, null, 2) + "\n")
}
// The official CLI builds item payloads; also expose a discovery catalog.
await writeFile(
  join(output, "registry.json"),
  JSON.stringify(manifest, null, 2) + "\n",
)
if (check) {
  try {
    for (const file of await readdir(output)) {
      assert.equal(
        await readFile(join(output, file), "utf8"),
        await readFile(join("public/r", file), "utf8"),
        `Registry output drifted: ${file}`,
      )
    }
    console.log("Registry schemas and reproducibility verified.")
  } finally {
    await rm(output, { recursive: true, force: true })
  }
}
