import { test, expect, type Page, type Locator } from "@playwright/test"
import { blockPages } from "../../lib/catalog"

const libraries = [
  ["Base UI", "base"],
  ["Radix", "radix"],
  ["React Aria", "react-aria"],
] as const
async function openBlock(page: Page, slug: string, library: string) {
  await page.goto("/blocks/" + slug)
  const block = page.locator("article")
  await expect(block.getByRole("textbox")).toBeVisible()
  if (library !== "Base UI") {
    await page.getByRole("combobox", { name: "UI library" }).click()
    await page.getByRole("option", { name: library, exact: true }).click()
    await expect(block.getByRole("textbox")).toBeVisible()
  }
  await block.getByRole("textbox").scrollIntoViewIfNeeded()
  return block
}
async function selectText(editor: Locator) {
  await editor.click()
  await editor.press("ControlOrMeta+a")
}
for (const [library, variant] of libraries) {
  test(`${library} blocks have matching commands, previews, and installed source`, async ({
    page,
  }) => {
    await page.goto("/blocks")
    const nav = page.getByRole("navigation", {
      name: "Documentation",
      exact: true,
    })
    await expect(nav).toBeVisible()
    await expect(page.locator("article [contenteditable=true]")).toHaveCount(0)
    for (const { href } of blockPages) {
      await expect(
        page
          .locator(`article a[href="${href}"]`)
          .filter({ has: page.locator("h2") }),
      ).toHaveCount(1)
    }
    const picker = page.getByRole("combobox", { name: "UI library" })
    await picker.click()
    for (const [title, value] of libraries) {
      await expect(
        page
          .getByRole("option", { name: title, exact: true })
          .locator(`svg[data-library-logo="${value}"]`),
      ).toBeVisible()
    }
    await page.getByRole("option", { name: library, exact: true }).click()
    await expect(
      picker.locator(`svg[data-library-logo="${variant}"]`),
    ).toHaveCount(1)
    for (const { slug: name, href, title } of blockPages) {
      if (name === "simple-editor")
        await page
          .locator("article")
          .getByRole("heading", { name: title, exact: true })
          .click()
      else await nav.getByRole("link", { name: title, exact: true }).click()
      await expect(page).toHaveURL(new RegExp(href + "$"))
      await expect(page).toHaveTitle(title + " – Portable Text for shadcn/ui")
      await expect(nav.locator('[aria-current="page"]')).toHaveText(title)
      await expect(nav.locator('[aria-current="page"]')).toBeInViewport()
      await expect(
        page
          .getByRole("navigation", { name: "Main", exact: true })
          .locator('[aria-current="page"]'),
      ).toHaveText("Blocks")
      const block = page.locator("article")
      await expect(block.getByRole("heading", { level: 1 })).toHaveText(title)
      await expect(block.getByRole("textbox")).toHaveCount(1)
      const fileName = `${name}-${variant}.json`
      await expect(block.getByRole("textbox")).toBeVisible()
      await expect(block.locator("code").first()).toContainText(
        "/r/" + fileName,
      )
      await block.getByRole("tab", { name: "Code", exact: true }).click()
      const payload = await (await page.request.get("/r/" + fileName)).json()
      const selector = block.getByRole("combobox", { name: "Installed file" })
      await expect(selector).toContainText(variant + "/" + name + ".tsx")
      await expect(
        block.getByRole("tabpanel", { name: "Code" }).locator("pre"),
      ).toContainText("export function PortableText")
      await selector.click()
      const options = page.getByRole("option")
      await expect(options).toHaveCount(payload.files.length)
      await page
        .getByRole("option", { name: "shared/editor.tsx", exact: true })
        .click()
      await expect(
        block.getByRole("tabpanel", { name: "Code" }).locator("pre"),
      ).toContainText("function PortableTextEditor")
      await block.getByRole("tab", { name: "Preview", exact: true }).click()
    }
    await expect(page.getByTestId("portable-text-json")).toHaveCount(0)
  })
  test(`${library} floating toolbar keeps a multi-line selection across keyboard and link edits`, async ({
    page,
  }) => {
    const block = await openBlock(page, "floating-editor", library)
    const editor = block.getByRole("textbox")
    const toolbar = block.getByRole("toolbar", { name: "Selection formatting" })
    await expect(toolbar).toHaveCount(0)
    await selectText(editor)
    // A fast keyboard user can request focus before the first paint.
    await page.keyboard.press("Alt+F10")
    await expect(toolbar.getByRole("button", { name: "Bold" })).toBeFocused()
    await expect(toolbar).toBeInViewport()
    await page.keyboard.press("Escape")
    await expect(editor).toBeFocused()
    await expect(toolbar).toHaveCount(0)
    await editor.press("ArrowLeft")
    await editor.press("ControlOrMeta+a")
    await toolbar.getByRole("button", { name: "Bold" }).click()
    await expect(editor.locator("strong")).toContainText("Select a few words")
    await selectText(editor)
    await toolbar.getByRole("button", { name: "Add link" }).click()
    const input = page.getByLabel("URL", { exact: true })
    await expect(input).toBeFocused()
    await input.fill("https://example.org/")
    await expect(toolbar).toBeInViewport()
    const initialScroll = await page.evaluate(() => window.scrollY)
    await page.evaluate(() => window.scrollBy({ top: 55, behavior: "instant" }))
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(initialScroll)
    await expect(input).toBeInViewport()
    await input.press("Enter")
    await expect(input).not.toBeVisible()
    await expect(editor).toBeFocused()
    await selectText(editor)
    await toolbar.getByRole("button", { name: "Edit link" }).click()
    await expect(input).toHaveValue("https://example.org/")
    await input.press("Escape")
    await expect(editor).toBeFocused()
    const preview = block.getByRole("tab", { name: "Preview" })
    await preview.focus()
    await expect(preview).toBeFocused()
    await expect(toolbar).toHaveCount(0)
  })
  test(`${library} form validates, serializes the latest value, isolates link submits, and resets`, async ({
    page,
  }) => {
    const block = await openBlock(page, "form-editor", library)
    const editor = block.getByRole("textbox", { name: "Feedback" })
    const submit = block.getByRole("button", { name: "Submit", exact: true })
    const message = block
      .getByRole("alert")
      .filter({ hasText: "Write some feedback before submitting." })
    await expect(editor).toHaveAccessibleDescription(
      "Tell us what worked and what we could improve.",
    )
    await submit.click()
    await expect(message).toBeVisible()
    await expect(editor).toBeFocused()
    await expect(editor).toHaveAttribute("aria-invalid", "true")
    await editor.pressSequentially("   ")
    await submit.click()
    await expect(message).toBeVisible()
    await selectText(editor)
    await page.keyboard.type("Fresh change")
    const body = await block
      .locator("form")
      .evaluate((form) => new FormData(form as HTMLFormElement).get("body"))
    expect(JSON.parse(String(body))[0].children[0].text).toBe("Fresh change")
    await expect(message).not.toBeVisible()
    await selectText(editor)
    await block.getByRole("button", { name: "Add link" }).click()
    await page.getByLabel("URL", { exact: true }).fill("https://example.com")
    await page.getByRole("button", { name: "Save", exact: true }).click()
    await expect(editor).toBeFocused()
    await expect(
      block.locator("form").getByText("Form validated.", { exact: false }),
    ).toHaveCount(0)
    await submit.click()
    await expect(
      block.locator("form").getByText("Form validated.", { exact: false }),
    ).toBeVisible()
    const saved = await block
      .locator("form")
      .evaluate((form) => new FormData(form as HTMLFormElement).get("body"))
    expect(JSON.parse(String(saved))[0].markDefs[0].href).toBe(
      "https://example.com",
    )
    await block.getByRole("button", { name: "Reset", exact: true }).click()
    await expect(editor).toHaveText("Share your thoughts...")
    await expect(message).not.toBeVisible()
    await expect(
      block.locator("form").getByText("Form validated.", { exact: false }),
    ).toHaveCount(0)
  })
}
test("library marks and active block links fit the mobile and desktop navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 730 })
  await page.goto("/")
  for (const [label, value] of libraries) {
    await expect(
      page
        .getByRole("button", { name: label, exact: true })
        .locator(`svg[data-library-logo="${value}"]`),
    ).toBeVisible()
  }
  await page.getByRole("button", { name: "React Aria", exact: true }).click()
  await page.getByRole("link", { name: "Browse blocks" }).click()
  await page.getByRole("heading", { name: "Form editor", exact: true }).click()
  await expect(page).toHaveURL(/\/blocks\/form-editor$/)
  const picker = page.getByRole("combobox", { name: "UI library" })
  await expect(picker.locator('[data-slot="select-value"]')).toHaveText(
    "React Aria",
  )
  await expect(
    picker.locator('svg[data-library-logo="react-aria"]'),
  ).toBeVisible()
  await page.getByRole("button", { name: "Open navigation" }).click()
  const sheet = page.getByRole("dialog")
  await expect(sheet.locator('[aria-current="page"]')).toHaveText("Form editor")
  await expect(sheet.locator('[aria-current="page"]')).toBeInViewport()
  await sheet
    .getByRole("link", { name: "Document editor", exact: true })
    .click()
  await expect(sheet).not.toBeVisible()
  await expect(page).toHaveURL(/\/blocks\/document-editor$/)
  await expect(page.locator("article")).toContainText(
    "document-editor-react-aria.json",
  )
  for (const width of [320, 768, 1024, 1440, 375]) {
    await page.setViewportSize({ width, height: 730 })
    await expect(
      page.getByRole("button", { name: "Choose theme" }),
    ).toBeInViewport({ ratio: 1 })
    await expect(
      page.getByRole("navigation", { name: "Documentation", exact: true }),
    ).toBeVisible({ visible: width >= 768 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
  }
})

test.describe("narrow touch screens", () => {
  test.use({
    viewport: { width: 360, height: 690 },
    hasTouch: true,
    isMobile: async ({ browserName }, provide) => {
      // Firefox supports touch input but has no mobile viewport mode.
      await provide(browserName !== "firefox")
    },
  })
  for (const [library] of libraries) {
    test(`${library} touch toolbar and link form fit the visual viewport`, async ({
      page,
    }) => {
      const block = await openBlock(page, "floating-editor", library)
      const editor = block.getByRole("textbox")
      await editor.scrollIntoViewIfNeeded()
      await editor.tap()
      // A touch selection uses the native Selection API. Browser automation
      // cannot drag the system's platform-specific selection handles.
      await editor.evaluate((element) => {
        const range = document.createRange()
        range.selectNodeContents(element)
        const selection = window.getSelection()!
        selection.removeAllRanges()
        selection.addRange(range)
      })
      const toolbar = block.getByRole("toolbar")
      await expect(toolbar).toBeInViewport({ ratio: 1 })
      await toolbar.getByRole("button", { name: "Add link" }).tap()
      const field = page.getByLabel("URL", { exact: true })
      await expect(field).toBeInViewport({ ratio: 1 })
      await field.fill("https://example.net")
      const save = page.getByRole("button", { name: "Save", exact: true })
      await expect(save).toBeInViewport({ ratio: 1 })
      await save.tap()
      await expect(field).toHaveCount(0)
      await expect(editor).toBeFocused()
      await expect(
        block.getByRole("button", { name: "Edit link" }),
      ).toBeVisible()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(360)
    })
  }
})
