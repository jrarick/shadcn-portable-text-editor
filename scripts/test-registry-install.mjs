import {
  mkdtemp,
  readFile,
  writeFile,
  mkdir,
  readdir,
  rm,
} from "node:fs/promises"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { execFileSync } from "node:child_process"
import assert from "node:assert/strict"
import { createServer } from "vite"
import { chromium } from "@playwright/test"

const projectRoot = process.cwd()
const config = JSON.parse(await readFile("components.json", "utf8"))
const tsconfig = JSON.parse(await readFile("tsconfig.json", "utf8"))
const packageJson = JSON.parse(await readFile("package.json", "utf8"))
const registryOrigin = process.env.REGISTRY_ORIGIN ?? "http://127.0.0.1:3000"
const root = await mkdtemp(join(tmpdir(), "pte-consumers-"))
const browser = await chromium.launch()
try {
  for (const [variant, base, primitivePackage] of [
    ["base", "base", "@base-ui/react"],
    ["radix", "radix", "radix-ui"],
    ["react-aria", "aria", "react-aria-components"],
  ]) {
    const cwd = join(root, variant)
    await mkdir(cwd)
    const consumerConfig = structuredClone(config)
    consumerConfig.style = `${base}-nova`
    consumerConfig.aliases.components = "@/custom/components"
    consumerConfig.aliases.ui = "@/custom/ui"
    consumerConfig.tailwind.css = "styles.css"
    await writeFile(
      join(cwd, "components.json"),
      JSON.stringify(consumerConfig),
    )
    await writeFile(join(cwd, "styles.css"), '@import "tailwindcss";\n')
    const compiler = structuredClone(tsconfig)
    delete compiler.compilerOptions.plugins
    compiler.compilerOptions.incremental = false
    compiler.include = ["**/*.ts", "**/*.tsx"]
    await writeFile(join(cwd, "tsconfig.json"), JSON.stringify(compiler))
    await writeFile(
      join(cwd, "package.json"),
      JSON.stringify({
        name: `pte-consumer-${variant}`,
        private: true,
        type: "module",
        packageManager: packageJson.packageManager,
        dependencies: {
          react: packageJson.dependencies.react,
          "react-dom": packageJson.dependencies["react-dom"],
        },
        devDependencies: {
          "@types/react": packageJson.devDependencies["@types/react"],
          "@types/react-dom": packageJson.devDependencies["@types/react-dom"],
        },
      }),
    )
    execFileSync(
      "pnpm",
      [
        "exec",
        "shadcn",
        "add",
        `${registryOrigin}/r/document-editor-${variant}.json`,
        "--yes",
        "--cwd",
        cwd,
      ],
      { cwd: projectRoot, stdio: "inherit" },
    )
    // Registry dependencies must make an actual fresh installation type-check.
    execFileSync(
      join(projectRoot, "node_modules/.bin/tsc"),
      ["--noEmit", "--project", join(cwd, "tsconfig.json")],
      { stdio: "inherit" },
    )
    const installed = JSON.parse(
      await readFile(join(cwd, "package.json"), "utf8"),
    )
    assert(installed.dependencies[primitivePackage])
    for (const other of [
      "@base-ui/react",
      "radix-ui",
      "react-aria-components",
      "next",
    ]) {
      if (other !== primitivePackage)
        assert(
          !installed.dependencies[other],
          `Unexpected dependency: ${other}`,
        )
    }
    const files = await readdir(join(cwd, "custom/components/portable-text"))
    assert.deepEqual(files.sort(), [variant, "shared"].sort())
    await writeFile(
      join(cwd, "index.html"),
      '<div id="root"></div><script type="module" src="/main.tsx"></script>',
    )
    await writeFile(
      join(cwd, "main.tsx"),
      `import React from "react"; import { createRoot } from "react-dom/client"; import { PortableTextDocumentEditor } from "@/custom/components/portable-text/${variant}/document-editor"; createRoot(document.getElementById("root")!).render(<PortableTextDocumentEditor />);`,
    )
    const server = await createServer({
      configFile: false,
      root: cwd,
      resolve: { alias: { "@": cwd } },
      oxc: { jsx: { runtime: "automatic" } },
      server: { host: "127.0.0.1", port: 0 },
    })
    try {
      await server.listen()
      const page = await browser.newPage()
      const errors = []
      page.on("pageerror", (error) => errors.push(error.message))
      await page.goto(server.resolvedUrls.local[0])
      await page
        .getByRole("textbox", { name: "Portable Text editor" })
        .waitFor()
      await page
        .getByRole("textbox", { name: "Portable Text editor" })
        .fill("Standalone editor")
      await page.getByRole("textbox", { name: "Portable Text editor" }).focus()
      await page.keyboard.press("ControlOrMeta+a")
      await page.getByRole("button", { name: "Bold", exact: true }).click()
      await page
        .locator("strong")
        .filter({ hasText: "Standalone editor" })
        .waitFor()
      assert.deepEqual(errors, [])
      await page.close()
      console.log(
        `Verified ${variant}: custom aliases, type checking, isolated dependencies, and standalone React rendering.`,
      )
    } finally {
      await server.close()
    }
  }
} finally {
  await browser.close()
  await rm(root, { recursive: true, force: true })
}
