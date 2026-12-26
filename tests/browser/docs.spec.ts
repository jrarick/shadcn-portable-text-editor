import { test, expect, type Page } from "@playwright/test"
import { components, blockPages, pages, sitePages } from "../../lib/catalog"
import { configuredOrigin } from "../../lib/origin.mjs"

async function selectLibrary(page: Page, name: string) {
  const select = page.getByRole("combobox", { name: "UI library" })
  await select.click()
  await page.getByRole("option", { name, exact: true }).click()
  await expect(select).toContainText(name)
}

test("documentation links, content, landmarks and all declared anchors resolve", async ({
  page,
}) => {
  test.setTimeout(85000)
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  const anchors = new Map<string, Set<string>>()
  const links: string[] = []
  const sidebar = page.getByRole("navigation", {
    name: "Documentation",
    exact: true,
  })
  for (const { href: path, title } of sitePages) {
    if (path === "/" || path === "/docs") {
      const response = await page.goto(path)
      expect(response?.status(), path).toBe(200)
    } else {
      // Follow the persistent sidebar, including across the docs/blocks boundary.
      await sidebar.locator(`a[href="${path}"]`).click()
      await expect(page).toHaveURL(path)
    }
    await expect(page.locator("main h1")).toHaveCount(1)
    await expect(page.getByTestId("portable-text-json")).toHaveCount(
      path === "/" ? 1 : 0,
    )
    if (!["/docs/components", "/docs/agents", "/blocks"].includes(path))
      await expect(page.locator("[contenteditable=true]").first()).toBeVisible()
    await expect(
      page.getByText("The editor couldn’t start.", { exact: true }),
    ).toHaveCount(0)
    if (path !== "/") {
      await expect(
        page.getByRole("navigation", { name: "Previous and next" }),
      ).toBeVisible()
      await expect(page.locator("main h1")).toHaveText(title)
      await expect(sidebar.locator('[aria-current="page"]')).toHaveAttribute(
        "href",
        path,
      )
      if (path !== "/blocks")
        await expect(
          page.getByRole("navigation", { name: "On this page" }),
        ).toBeVisible()
    }
    anchors.set(
      path,
      new Set(
        await page
          .locator("[id]")
          .evaluateAll((items) => items.map((el) => el.id)),
      ),
    )
    links.push(
      ...(await page
        .locator('a[href^="/"], a[href^="#"]')
        .evaluateAll((items) =>
          items.map((el) => {
            const a = el as HTMLAnchorElement
            return a.pathname + a.hash
          }),
        )),
    )
  }
  for (const href of new Set(links)) {
    const [path, hash] = href.split("#")
    if (/\.(json|md|txt)$/.test(path)) {
      const file = await page.request.get(path)
      expect(file.status(), path).toBe(200)
      continue
    }
    expect(anchors.has(path), href).toBeTruthy()
    if (hash) expect(anchors.get(path)?.has(hash), href).toBeTruthy()
  }
  expect(errors).toEqual([])
  expect((await page.goto("/docs/nonexistent"))?.status()).toBe(404)
  expect((await page.goto("/blocks/nonexistent"))?.status()).toBe(404)
})

test("preview stays editable across code tabs and matches the selected library", async ({
  page,
  context,
  baseURL,
  browserName,
}) => {
  // Only Chromium supports granting both system clipboard permissions here.
  const canReadClipboard = browserName === "chromium"
  const origin = configuredOrigin() ?? baseURL!
  if (canReadClipboard)
    await context.grantPermissions(["clipboard-write", "clipboard-read"])
  await page.goto("/docs/components/links")
  const editor = page.getByRole("textbox", { name: "Portable Text editor" })
  await editor.click()
  await editor.press("End")
  await page.keyboard.type(" Kept while reading source")
  const preview = page.getByRole("tab", { name: "Preview" })
  const code = page.getByRole("tab", { name: "Code" })
  const copyCommand = page.getByRole("button", {
    name: "Copy installation command",
  })
  const panel = page.getByRole("tabpanel", { name: "Code" })
  await code.click()
  await expect(panel).toContainText("@/components/portable-text/base/links")
  await preview.click()
  await expect(editor).toContainText("Kept while reading source")
  await code.click()
  await selectLibrary(page, "React Aria")
  await expect(page).toHaveURL(/\/docs\/components\/links$/)
  await expect(code).toHaveAttribute("aria-selected", "true")
  await expect(panel).toContainText(
    "@/components/portable-text/react-aria/links",
  )
  const copyCode = panel.getByRole("button", { name: "Copy code", exact: true })
  await expect(copyCode).toBeEnabled()
  if (canReadClipboard) {
    await copyCode.click()
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toContain("@/components/portable-text/react-aria/links")
  }
  async function checkCommand(prefix: string) {
    const command = `${prefix} shadcn@latest add ${origin}/r/links-react-aria.json`
    await expect(page.getByText(command, { exact: true })).toBeVisible()
    await expect(copyCommand).toBeEnabled()
    if (canReadClipboard) {
      await copyCommand.click()
      await expect
        .poll(() => page.evaluate(() => navigator.clipboard.readText()))
        .toBe(command)
    }
  }
  await checkCommand("pnpm dlx")
  await page.getByRole("button", { name: "Package manager" }).click()
  await page.getByRole("menuitemradio", { name: "npm", exact: true }).click()
  await checkCommand("npx")
  const path = "/docs/components/links.md?library=react-aria"
  const markdown = await page.request.get(path)
  if (canReadClipboard) {
    await page.getByRole("button", { name: "Copy page as Markdown" }).click()
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(await markdown.text())
  }
  await page.getByRole("button", { name: "More page options" }).click()
  await expect(
    page.getByRole("menuitem", { name: "View as Markdown" }),
  ).toHaveAttribute("href", path)
  if (canReadClipboard) {
    await page.getByRole("menuitem", { name: "Copy Markdown link" }).click()
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(origin + path)
  } else {
    await page.keyboard.press("Escape")
  }
  await preview.click()
  await expect(editor).toBeVisible()
  await expect(page.getByRole("button", { name: "Add link" })).toHaveAttribute(
    "data-slot",
    "button",
  )
  await page
    .getByRole("navigation", { name: "Previous and next" })
    .getByRole("link", { name: "Images" })
    .click()
  await expect(page).toHaveURL(/\/docs\/components\/images$/)
  await expect(page.locator("main")).toContainText("images-react-aria.json")
  await page.getByRole("link", { name: "Portable Text home" }).click()
  await expect(
    page.getByRole("button", { name: "React Aria", exact: true }),
  ).toHaveAttribute("aria-pressed", "true")
  await expect(page.locator("main")).toContainText(
    "document-editor-react-aria.json",
  )
})

test("search prioritizes exact page titles and agent aliases across sections", async ({
  page,
}) => {
  await page.goto("/docs")
  await expect(page.getByRole("textbox")).toBeVisible()
  await page.keyboard.press("Control+k")
  const dialog = page.getByRole("dialog")
  const input = dialog.getByRole("combobox")
  const selected = dialog.getByRole("option", { selected: true })
  for (const item of pages) {
    await input.fill(item.title.toLowerCase())
    await expect(selected).toHaveText(item.title)
  }
  for (const query of [
    "llms.txt",
    "llms-full.txt",
    "MCP",
    "AI",
    "Markdown",
    "namespace",
  ]) {
    await input.fill(query)
    await expect(selected).toHaveText("Working with agents")
  }
  await input.fill("Links")
  await page.keyboard.press("ArrowDown")
  await expect(selected).not.toHaveText("Links")
  await page.keyboard.press("ArrowUp")
  await expect(selected).toHaveText("Links")
  await input.fill("zzzzzzzz")
  await expect(dialog.getByText("No documentation found.")).toBeVisible()
  await input.clear()
  await expect(selected).toHaveText("Introduction")
})

test("keyboard search finds guide, component, and block destinations", async ({
  page,
}) => {
  await page.goto("/docs")
  await expect(
    page.getByRole("textbox", { name: "Portable Text editor" }),
  ).toBeVisible()
  for (const [term, path, title = term] of [
    ["llms.txt", "/docs/agents", "Working with agents"],
    ["Build an editor", "/docs/composition"],
    ["Text marks", "/docs/components/marks"],
    ["Floating toolbar", "/blocks/floating-editor"],
  ]) {
    await page.keyboard.press("Control+k")
    const dialog = page.getByRole("dialog")
    await expect(dialog).toBeVisible()
    await dialog.getByRole("combobox").fill(term)
    await expect(
      dialog.getByRole("option", { name: title, exact: true }),
    ).toBeVisible()
    await page.keyboard.press("Enter")
    await expect(dialog).not.toBeVisible()
    await expect
      .poll(() => new URL(page.url()).pathname + new URL(page.url()).hash)
      .toBe(path)
  }
  await expect(
    page.getByRole("heading", { name: "Floating toolbar", level: 1 }),
  ).toBeInViewport()
})

test("guide previews are independent, custom schema rejects unsupported pasted markup", async ({
  page,
}) => {
  await page.goto("/docs/composition")
  const editors = page.locator("article").getByRole("textbox")
  await expect(editors).toHaveCount(5)
  const placeholder = editors.first().getByText("Start writing...")
  const start = await placeholder.evaluate(
    (node) => node.getBoundingClientRect().x,
  )
  await editors.first().click()
  await page.keyboard.type("My first paragraph")
  const line = editors.first().getByText("My first paragraph", { exact: true })
  expect(
    await line.evaluate((node) => node.getBoundingClientRect().x),
  ).toBeCloseTo(start, 0)
  await editors.first().press("Enter")
  await page.keyboard.type("Another line")
  await expect(editors.nth(1)).not.toContainText("My first paragraph")
  await page.goto("/docs/schema#custom")
  const summary = page.getByRole("textbox")
  await expect(summary).toContainText("bold")
  await summary.click()
  await summary.press("ControlOrMeta+a")
  await summary.evaluate((node) => {
    const event = new ClipboardEvent("paste", {
      clipboardData: new DataTransfer(),
      bubbles: true,
      cancelable: true,
    })
    // Firefox creates its own DataTransfer for synthetic clipboard events.
    const data = event.clipboardData!
    data.setData(
      "text/html",
      '<h2>Title</h2><p><strong>Allowed</strong> <em>Plain</em> <a href="https://example.com">Words</a></p>',
    )
    data.setData("text/plain", "Title\nAllowed Plain Words")
    node.dispatchEvent(event)
  })
  await expect(summary).toContainText("Words")
  await expect(summary.locator("em,h2,a,figure")).toHaveCount(0)
  await expect(summary.locator("strong")).toContainText("Allowed")
})

test("mobile sheet, outline, theme, and library selector work without horizontal overflow", async ({
  page,
}) => {
  test.setTimeout(85000)
  await page.setViewportSize({ width: 375, height: 770 })
  await page.goto("/docs")
  await expect(page.getByRole("textbox")).toBeVisible()
  await page.getByRole("button", { name: "Open navigation" }).click()
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Text marks" })
    .click()
  await expect(page).toHaveURL(/\/docs\/components\/marks$/)
  await page.getByRole("button", { name: "Choose theme" }).click()
  await page.getByRole("menuitemradio", { name: "Dark" }).click()
  await expect(page.locator("html")).toHaveClass(/dark/)
  await page.getByRole("button", { name: "On this page" }).click()
  await page.getByRole("menuitem", { name: "API reference" }).click()
  await expect(page.locator("#api")).toBeInViewport()
  await selectLibrary(page, "Radix")
  for (const path of [
    "/",
    "/blocks",
    ...blockPages.map(({ href }) => href),
    "/docs/composition",
    "/docs/installation",
    ...components.map((c) => "/docs/components/" + c.slug),
  ]) {
    await page.goto(path)
    await expect(page.locator("html")).toHaveClass(/dark/)
    if (path !== "/blocks")
      await expect(page.locator("[contenteditable=true]").first()).toBeVisible()
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth), {
        message: path,
      })
      .toBeLessThanOrEqual(375)
    const block = blockPages.find((entry) => entry.href === path)
    if (block) {
      const section = page.locator("article")
      await expect(section).toContainText(block.slug + "-radix.json")
      await section.getByRole("tab", { name: "Code" }).click()
      await expect(
        section.getByRole("combobox", { name: "Installed file" }),
      ).toBeVisible()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(375)
    }
  }
})
