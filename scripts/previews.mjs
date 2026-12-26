import { readFile, readdir, mkdir, writeFile } from "node:fs/promises"
import assert from "node:assert/strict"
import { pathToFileURL } from "node:url"

import { forLibrary, adapters } from "../lib/registry.mjs"

export async function generatePreviews(check = false) {
  for (const directory of ["blocks", "examples"]) {
    const files = (await readdir(`registry/${directory}`)).filter((file) =>
      file.endsWith(".tsx"),
    )
    for (const library of Object.keys(adapters)) {
      const output = `registry/generated/${library}/${directory}`
      if (!check) await mkdir(output, { recursive: true })
      for (const file of files) {
        const original = await readFile(`registry/${directory}/${file}`, "utf8")
        const preview = forLibrary(original, library).replace(
          /from "\.\.\/(shared|base|radix|react-aria)\//g,
          'from "../../../$1/',
        )
        const path = `${output}/${file}`
        if (check)
          assert.equal(
            await readFile(path, "utf8"),
            preview,
            `Stale preview: ${path}`,
          )
        else if ((await readFile(path, "utf8").catch(() => null)) !== preview)
          await writeFile(path, preview)
      }
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href)
  await generatePreviews()
