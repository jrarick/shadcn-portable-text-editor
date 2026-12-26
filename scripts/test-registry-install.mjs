import assert from "node:assert/strict"
import { execFile } from "node:child_process"
import {
  mkdtemp,
  readFile,
  writeFile,
  mkdir,
  readdir,
  rm,
} from "node:fs/promises"
import { createServer as createRegistry } from "node:http"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { promisify } from "node:util"
import { chromium } from "@playwright/test"
import { createServer } from "vite"
import { adapters, consumerCode } from "../lib/registry.mjs"

const run = promisify(execFile)
const projectRoot = process.cwd()
const shadcn = join(projectRoot, "node_modules/.bin/shadcn")
const read = async (path) => JSON.parse(await readFile(path, "utf8"))
const config = await read("components.json")
const tsconfig = await read("tsconfig.json")
const pkg = await read("package.json")
const registry = createRegistry(async (request, response) => {
  // shadcn search sends query and pagination parameters to the static catalog.
  const path = request.url.split("?")[0]
  if (!/^\/r\/[a-z-]+\.json$/.test(path)) return response.writeHead(404).end()
  try {
    const json = await readFile(join("public", path))
    response.writeHead(200, { "Content-Type": "application/json" }).end(json)
  } catch {
    response.writeHead(404).end()
  }
})
await new Promise((resolve) => registry.listen(0, "127.0.0.1", resolve))
const origin =
  process.env.TEST_REGISTRY_ORIGIN ??
  `http://127.0.0.1:${registry.address().port}`
const root = await mkdtemp(join(tmpdir(), "pte-consumers-"))

async function scaffold(variant, name) {
  const cwd = join(root, variant + "-" + name)
  await mkdir(cwd)
  const consumer = structuredClone(config)
  if (name === "groups") consumer.registries["@pte"] = `${origin}/r/{name}.json`
  consumer.style = adapters[variant].style + "-nova"
  consumer.aliases.components = "@/custom/components"
  consumer.aliases.ui = "@/custom/ui"
  consumer.tailwind.css = "styles.css"
  consumer.rsc = false
  const compiler = structuredClone(tsconfig)
  delete compiler.compilerOptions.plugins
  Object.assign(compiler.compilerOptions, {
    incremental: false,
    noUnusedLocals: true,
    noUnusedParameters: true,
    verbatimModuleSyntax: true,
  })
  compiler.include = ["**/*.ts", "**/*.tsx"]
  await writeFile(join(cwd, "tsconfig.json"), JSON.stringify(compiler))
  await writeFile(join(cwd, "components.json"), JSON.stringify(consumer))
  await writeFile(join(cwd, "styles.css"), '@import "tailwindcss";\n')
  await writeFile(
    join(cwd, "package.json"),
    JSON.stringify({
      name: `pte-${variant}-${name}`,
      private: true,
      type: "module",
      packageManager: pkg.packageManager,
      dependencies: {
        react: pkg.dependencies.react,
        "react-dom": pkg.dependencies["react-dom"],
      },
      devDependencies: {
        "@types/react": pkg.devDependencies["@types/react"],
        "@types/react-dom": pkg.devDependencies["@types/react-dom"],
      },
    }),
  )
  return cwd
}

async function install(cwd, name, variant, namespaced = false) {
  const item = name === "editor" ? name : `${name}-${variant}`
  const target = namespaced ? `@pte/${item}` : `${origin}/r/${item}.json`
  const result = run(shadcn, ["add", target, "--yes", "--cwd", cwd], {
    cwd: projectRoot,
    timeout: 65000,
  })
  // Reject overwrite prompts exactly as a developer preserving local changes would.
  result.child.stdout.on("data", (chunk) => {
    if (process.env.DEBUG_INSTALL) process.stdout.write(chunk)
    if (chunk.includes("(y/N)")) result.child.stdin.write("\r")
    if (chunk.includes("Import from ")) result.child.stdin.end()
  })
  const { stdout, stderr } = await result
  const base = join(cwd, "custom/components/portable-text")
  const manifest = await read(`public/r/${item}.json`)
  for (const file of manifest.files) {
    const fileName = file.target.replace("@components", "custom/components")
    const code = await readFile(join(cwd, fileName), "utf8").catch(() =>
      assert.fail(`Missing ${fileName}\n${stdout}${stderr}`),
    )
    assert(!code.includes("preview-ui") && !code.includes("@/components/ui/"))
  }
  assert.deepEqual(
    (await readdir(base)).sort(),
    name === "editor" ? ["shared"] : [variant, "shared"].sort(),
  )
  const { dependencies } = await read(join(cwd, "package.json"))
  for (const dependency of Object.keys(dependencies)) {
    if (!dependency.startsWith("@portabletext/")) continue
    const installed = await read(
      join(cwd, "node_modules", dependency, "package.json"),
    )
    assert.equal(
      installed.version,
      pkg.dependencies[dependency],
      `${item}: ${dependency}`,
    )
  }
  for (const { dependency } of Object.values(adapters)) {
    assert.equal(
      !!dependencies[dependency],
      name !== "editor" && dependency === adapters[variant].dependency,
      `${item}: ${dependency}`,
    )
  }
  assert(!dependencies.next)
  if (name === "editor") assert(!dependencies["@portabletext/toolbar"])
  if (name === "simple-editor") {
    const files = await readdir(join(cwd, "custom/ui"))
    assert(!files.includes("dialog.tsx") && !files.includes("select.tsx"))
  }
}

async function compile(cwd, code) {
  await writeFile(join(cwd, "main.tsx"), code)
  await run(join(projectRoot, "node_modules/.bin/tsc"), [
    "--noEmit",
    "--project",
    join(cwd, "tsconfig.json"),
  ])
}

async function copyExample(cwd, variant, example) {
  const source = await readFile(`registry/examples/${example}.tsx`, "utf8")
  const code = consumerCode(source, variant)
    .replaceAll("@/components/ui/", "@/custom/ui/")
    .replaceAll("@/components/", "@/custom/components/")
  await writeFile(join(cwd, example + ".tsx"), code)
}

async function render(browser, cwd, verify) {
  await writeFile(
    join(cwd, "index.html"),
    '<div id="root"></div><script type="module" src="/main.tsx"></script>',
  )
  const server = await createServer({
    configFile: false,
    root: cwd,
    resolve: { alias: { "@": cwd } },
    oxc: { jsx: { runtime: "automatic" } },
    server: { host: "127.0.0.1", port: 0 },
  })
  const page = await browser.newPage()
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  try {
    await server.listen()
    await page.route("https://images.example.org/**", (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg width="10" height="10" xmlns="http://www.w3.org/2000/svg"/>',
      }),
    )
    await page.goto(server.resolvedUrls.local[0])
    await verify(page)
    assert.deepEqual(errors, [])
  } catch (error) {
    console.error(errors)
    throw error
  } finally {
    await page.close()
    await server.close()
  }
}

async function verifyEditing(page, name) {
  const first = page.locator("section").first()
  const editor = first.getByRole("textbox")
  await editor.click()
  await editor.pressSequentially("Standalone editor")
  await editor.focus()
  await page.keyboard.press("ControlOrMeta+a")
  const bold = first.getByRole("button", { name: "Bold", exact: true })
  await bold.waitFor()
  await bold.focus()
  await page.keyboard.press("Space")
  await editor
    .locator("strong")
    .filter({ hasText: "Standalone editor" })
    .waitFor()
  const second = page.locator("section").last().getByRole("textbox")
  await second.click()
  await second.pressSequentially("Second editor")
  assert.equal(await second.textContent(), "Second editor")
  assert.equal(await second.locator("strong").count(), 0)
  assert.equal(await editor.textContent(), "Standalone editor")
  if (name === "form-editor") {
    await first.getByRole("button", { name: "Submit" }).click()
    await first
      .locator("output")
      .filter({ hasText: "Standalone editor" })
      .waitFor()
  }
}

const blocks = {
  "simple-editor": "PortableTextSimpleEditor",
  "document-editor": "PortableTextDocumentEditor",
  "floating-editor": "PortableTextFloatingEditor",
  "form-editor": "PortableTextFormEditor",
}
async function checkBlock(browser, variant, name) {
  const cwd = await scaffold(variant, name)
  await install(cwd, name, variant)
  if (name === "form-editor") await copyExample(cwd, variant, "form")
  const component = blocks[name]
  const body =
    name === "form-editor"
      ? `<form onSubmit={(e)=>{e.preventDefault();const form=e.currentTarget; form.querySelector("output")!.value=String(new FormData(form).get("body"))}}>
       <PortableTextFormEditor name="body" label="Body" required /><button>Submit</button><output/>
    </form>`
      : `<${component} />`
  await compile(
    cwd,
    `import {createRoot} from "react-dom/client"
    import { ${component} } from "@/custom/components/portable-text/${variant}/${name}"
    createRoot(document.getElementById("root")!).render(<><section>${body}</section><section>${body}</section></>)`,
  )
  await render(browser, cwd, (page) => verifyEditing(page, name))
  console.log(
    `Verified ${variant} ${name} — install, aliases, types, keyboard editing and independent editors.`,
  )
}

async function verifyRoundTrip(page) {
  const editor = page.getByRole("textbox")
  await editor.locator("figure").waitFor()
  await editor.locator("p").last().click()
  await page.keyboard.press("End")
  await page.keyboard.type(" updated")
  const output = page.locator("output")
  await output.filter({ hasText: "After updated" }).waitFor()
  const saved = JSON.parse(await output.textContent())
  assert.equal(saved.length, 3)
  assert.equal(saved[0].children[0].text, "Before")
  assert.deepEqual(saved[1], {
    _key: "photo",
    _type: "image",
    src: "https://images.example.org/photo",
    alt: "Landscape",
    caption: "View",
  })
  assert.equal(saved[2].children[0].text, "After updated")
  await page.getByRole("button", { name: "Open document" }).click()
  await page.getByRole("button", { name: "Add image", exact: true }).waitFor()
  await editor.locator("figcaption").filter({ hasText: "View" }).waitFor()
  assert.equal(await editor.locator("p").first().textContent(), "Before")
  assert.equal(await editor.locator("p").last().textContent(), "After updated")
}

async function checkGroups(browser, variant) {
  const cwd = await scaffold(variant, "groups")
  const item = `simple-editor-${variant}`
  const search = await run(shadcn, [
    "search",
    "@pte",
    "-q",
    "simple-editor",
    "--cwd",
    cwd,
  ])
  assert(search.stdout.includes(item), `Missing ${item} in @pte search`)
  const view = await run(shadcn, ["view", `@pte/${item}`, "--cwd", cwd])
  const [result] = JSON.parse(view.stdout)
  assert.equal(result.name, item)
  assert(result.files[0].content.includes("PortableTextSimpleEditor"))
  assert.equal(result.meta.primitiveLibrary, variant)
  console.log(`Verified @pte discovery and source for ${variant}`)
  const editorPath = join(
    cwd,
    "custom/components/portable-text/shared/editor.tsx",
  )
  const marker = "// Local customization"
  for (const name of [
    "editor",
    "toolbar",
    "links",
    "block-formatting",
    "images",
  ]) {
    await install(cwd, name, variant, true)
    if (name === "editor")
      await writeFile(
        editorPath,
        marker + "\n" + (await readFile(editorPath, "utf8")),
      )
    else
      assert(
        (await readFile(editorPath, "utf8")).startsWith(marker),
        "Overwrote consumer changes",
      )
    const examples = {
      editor: ["editor"],
      toolbar: ["toolbar", "marks", "history", "schema"],
      links: ["links"],
      "block-formatting": ["paragraphs", "styles", "lists", "alignment"],
      images: ["images"],
    }
    for (const example of examples[name])
      await copyExample(cwd, variant, example)
    await compile(
      cwd,
      `import {createRoot} from "react-dom/client"
      import Example from "./${examples[name][0]}"
      createRoot(document.getElementById("root")!).render(<Example/>)`,
    )
    await render(browser, cwd, async (page) => {
      const editor = page.getByRole("textbox")
      await editor.click()
      await editor.pressSequentially("First")
      await editor.press("Enter")
      await editor.pressSequentially("Second")
      assert.deepEqual(await editor.locator("p").allTextContents(), [
        "First",
        "Second",
      ])
      assert.equal(
        await page.getByRole("toolbar").count(),
        name === "editor" ? 0 : 1,
      )
    })
  }
  // The last guide step copies the finished composition beside the installed controls.
  for (const name of ["simple-editor", "document-editor"]) {
    const { files } = await read(`public/r/${name}-${variant}.json`)
    const entry = files[0]
    await writeFile(
      join(cwd, entry.target.replace("@components", "custom/components")),
      entry.content,
    )
  }
  await compile(
    cwd,
    `import {createRoot} from "react-dom/client"
    import {useState} from "react"
    import type {PortableTextValue} from "@/custom/components/portable-text/shared/editor"
    import {PortableTextSimpleEditor} from "@/custom/components/portable-text/${variant}/simple-editor"
    import {PortableTextDocumentEditor} from "@/custom/components/portable-text/${variant}/document-editor"
    const initial:PortableTextValue=[
      {_type:"block",_key:"first",style:"normal",markDefs:[],children:[{_type:"span",_key:"a",text:"Before",marks:[]}]},
      {_type:"image",_key:"photo",src:"https://images.example.org/photo",alt:"Landscape",caption:"View"},
      {_type:"block",_key:"last",style:"normal",markDefs:[],children:[{_type:"span",_key:"b",text:"After",marks:[]}]},
    ]
    function Test() {
      const [saved,save]=useState(initial)
      const [open,toggle]=useState(false)
      return <>{open ? <PortableTextDocumentEditor initialValue={saved}/> :
        <PortableTextSimpleEditor initialValue={initial} onChange={save}/>}
        <button onClick={()=>toggle(true)}>Open document</button>
        <output>{JSON.stringify(saved)}</output></>
    }
    createRoot(document.getElementById("root")!).render(<Test/>)`,
  )
  await render(browser, cwd, verifyRoundTrip)
  console.log(
    `Verified the guide, incremental installation and image round trip for ${variant}.`,
  )
}

let browser
try {
  browser = await chromium.launch()
  for (const variant of Object.keys(adapters)) {
    if (process.env.TEST_LIBRARY && process.env.TEST_LIBRARY !== variant)
      continue
    for (const name of Object.keys(blocks)) {
      if (!process.env.TEST_ITEM || process.env.TEST_ITEM === name)
        await checkBlock(browser, variant, name)
    }
    if (!process.env.TEST_ITEM || process.env.TEST_ITEM === "groups")
      await checkGroups(browser, variant)
  }
} catch (error) {
  if (error.stdout) console.error(error.stdout)
  if (error.stderr) console.error(error.stderr)
  throw error
} finally {
  await browser?.close()
  registry.close()
  await rm(root, { recursive: true, force: true })
}
