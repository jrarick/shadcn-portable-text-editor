import { describe, expect, it } from "vitest"
import { blocks, components, itemName, libraries } from "@/lib/catalog"
import { consumerCode } from "@/lib/registry.mjs"
import { items } from "../registry.json"

const groups = [...new Set(components.map(({ group }) => group))]
const names = [...groups, ...blocks.map(({ slug }) => slug)]

describe("registry and documentation", () => {
  it("publishes exactly the items used in the guides, references, and gallery", () => {
    const expected = new Set(
      libraries.flatMap(({ value }) =>
        names.map((name) => itemName(name, value)),
      ),
    )
    expect(items.map(({ name }) => name).sort()).toEqual([...expected].sort())
    const core = items.find(({ name }) => name === "editor")!
    expect(core.registryDependencies).toEqual([])
    expect(
      core.files.every(({ path }) => path.startsWith("registry/shared/")),
    ).toBe(true)
    expect(
      core.dependencies.some((pkg) => pkg.startsWith("@portabletext/toolbar@")),
    ).toBe(false)
  })

  for (const { value, label, style } of libraries) {
    it(`keeps ${label} imports, groups, and block entry points aligned`, () => {
      const command = consumerCode("init --base {base}", value)
      expect(command).toBe("init --base " + style)
      for (const name of names) {
        const id = itemName(name, value)
        const item = items.find((item) => item.name === id)!
        const targets = item.files.map(({ target }) => target)
        expect(new Set(targets).size).toBe(targets.length)
        expect(targets).toContain("@components/portable-text/shared/editor.tsx")
        if (name === "editor") continue
        expect(item.meta.primitiveLibrary).toBe(value)
        for (const { value: other, dependency } of libraries) {
          expect(
            item.dependencies.some((d) => d.startsWith(dependency + "@")),
          ).toBe(other === value)
        }
        const block = blocks.find(({ slug }) => slug === name)
        if (block) {
          const entry = consumerCode(`../blocks/${block.slug}`, value)
          expect(targets[0]).toBe(
            entry.replace("@/components", "@components") + ".tsx",
          )
          expect(item.type).toBe("registry:block")
        }
        const controls = targets
          .filter((path) => path.includes(`/${value}/`))
          .map((path) => path.split("/").pop())
        expect(controls).toContain("toolbar.tsx")
        expect(controls.includes("formatting.tsx")).toBe(
          name === "block-formatting" || name === "document-editor",
        )
        expect(controls.includes("images.tsx")).toBe(
          name === "images" || name === "document-editor",
        )
        expect(controls.includes("links.tsx")).toBe(name === "links" || !!block)
      }
    })
  }
})
