import { test, expect, type Page } from "@playwright/test"

const libraries = ["Base UI", "Radix", "React Aria"]
const editor = (page: Page) =>
  page.getByRole("textbox", { name: "Portable Text editor" })
const output = (page: Page) => page.getByTestId("portable-text-json")
async function selectAll(page: Page) {
  await editor(page).focus()
  await page.keyboard.press("ControlOrMeta+a")
}
async function replaceText(page: Page, text: string) {
  // Real keystrokes go through the editor's beforeinput handler in every browser.
  await selectAll(page)
  await page.keyboard.type(text)
}
async function start(page: Page, library: string) {
  await page.goto("/")
  await expect(editor(page)).toBeVisible()
  if (library !== "Base UI")
    await page.getByRole("button", { name: library, exact: true }).click()
  await expect(editor(page)).toBeVisible()
}
for (const library of libraries) {
  test(`${library}: formatting, styles, lists, alignment, and history`, async ({
    page,
  }) => {
    await start(page, library)
    await replaceText(page, "Hello editor")
    await selectAll(page)
    await page.getByRole("button", { name: "Bold", exact: true }).click()
    await expect(output(page)).toContainText('"strong"')
    await page.getByLabel("Align center", { exact: true }).click()
    await expect(output(page)).toContainText('"textAlign": "center"')
    await page.getByLabel("Bulleted list", { exact: true }).click()
    await expect(output(page)).toContainText('"listItem": "bullet"')
    await editor(page).focus()
    await page.keyboard.press("Tab")
    await expect(output(page)).toContainText('"level": 2')
    await page.getByRole("button", { name: "Undo", exact: true }).click()
    await expect(output(page)).toContainText('"level": 1')
    await page.getByRole("button", { name: "Redo", exact: true }).click()
    await expect(output(page)).toContainText('"level": 2')
    await page
      .getByRole(library === "React Aria" ? "button" : "combobox", {
        name: /Text style/,
      })
      .click()
    await page.getByRole("option", { name: "Heading 2" }).click()
    await expect(output(page)).toContainText('"style": "h2"')
    if (library === "React Aria")
      await expect(
        page.getByRole("button", { name: /Text style/ }),
      ).toHaveAccessibleName(/Heading 2/)
  })
  test(`${library}: link validation, save, edit, remove, and Escape`, async ({
    page,
  }) => {
    await start(page, library)
    await replaceText(page, "Link text")
    await selectAll(page)
    await page.getByRole("button", { name: "Add link", exact: true }).click()
    await page.getByLabel("URL", { exact: true }).fill("javascript:alert(1)")
    await page.getByRole("button", { name: "Save", exact: true }).click()
    await expect(page.getByText("Enter a valid URL")).toBeVisible()
    await page.getByLabel("URL", { exact: true }).fill("https://example.com")
    await page.getByRole("button", { name: "Save", exact: true }).click()
    await expect(output(page)).toContainText('"href": "https://example.com"')
    await expect(editor(page)).toBeFocused()
    await selectAll(page)
    await page.getByRole("button", { name: "Edit link", exact: true }).click()
    await page.getByLabel("URL", { exact: true }).fill("https://example.org")
    await page.getByRole("button", { name: "Save", exact: true }).click()
    await expect(output(page)).toContainText('"href": "https://example.org"')
    await selectAll(page)
    await page.getByRole("button", { name: "Edit link", exact: true }).click()
    await page.keyboard.press("Escape")
    await expect(page.getByLabel("URL", { exact: true })).not.toBeVisible()
    await expect(editor(page)).toBeFocused()
    // Move the caret to reopen the preview after an explicit dismissal.
    await editor(page).focus()
    await page.keyboard.press("ArrowLeft")
    await page.keyboard.press("ArrowRight")
    await page.getByRole("button", { name: "Remove", exact: true }).click()
    await expect(output(page)).not.toContainText('"href"')
  })
  test(`${library}: link validation leaves the wrapped toolbar accessible`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await start(page, library)
    await replaceText(page, "Example")
    await selectAll(page)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }))
    const toolbar = page.getByRole("toolbar")
    await toolbar.getByRole("button", { name: "Add link" }).click()
    const input = page.getByLabel("URL", { exact: true })
    await input.fill("invalid")
    const save = page.getByRole("button", { name: "Save", exact: true })
    await save.click()
    await expect(page.getByText("Enter a valid URL")).toBeVisible()
    await expect(input).toBeFocused()
    await expect(save).toBeInViewport({ ratio: 1 })
    await expect
      .poll(async () => {
        const controls = await toolbar.boundingBox()
        const form = await page
          .locator("form")
          .filter({ has: input })
          .boundingBox()
        return (
          !!controls &&
          !!form &&
          (form.y + form.height <= controls.y ||
            form.y >= controls.y + controls.height)
        )
      })
      .toBe(true)
    await input.press("Escape")
    await expect(editor(page)).toBeFocused()
  })
  test(`${library}: image dialog, editing, removal, and focus`, async ({
    page,
  }) => {
    await start(page, library)
    await page.route("https://example.com/image.png", (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg width="48" height="32" xmlns="http://www.w3.org/2000/svg"/>',
      }),
    )
    await page.getByRole("button", { name: "Add image", exact: true }).click()
    await expect(page.getByRole("dialog")).toBeVisible()
    await page.getByLabel("Image URL").fill("https://example.com/image.png")
    await page.getByLabel("Alt text (optional)").fill("Example")
    await page.getByLabel("Caption (optional)").fill("Original caption")
    await page.getByRole("button", { name: "Save", exact: true }).click()
    await expect(output(page)).toContainText('"_type": "image"')
    await expect(
      editor(page).getByRole("img", { name: "Example" }),
    ).toBeVisible()
    await expect(page.getByRole("dialog", { name: "Add image" })).toHaveCount(0)
    await expect(editor(page)).toBeFocused()
    await editor(page).locator("figure").click()
    await page.getByRole("button", { name: "Edit image", exact: true }).click()
    await page.getByLabel("Caption (optional)").fill("Updated caption")
    await page.getByRole("button", { name: "Save", exact: true }).click()
    await expect(output(page)).toContainText("Updated caption")
    await editor(page).focus()
    await page.keyboard.press("ArrowDown")
    await editor(page).locator("figure").click()
    await page.getByRole("button", { name: "Remove", exact: true }).click()
    await expect(output(page)).not.toContainText('"_type": "image"')
    await page.getByRole("button", { name: "Add image", exact: true }).click()
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).not.toBeVisible()
    await expect(editor(page)).toBeFocused()
  })
}
test("switching resets content, history, and overlays", async ({ page }) => {
  await start(page, "Base UI")
  await replaceText(page, "Discard this")
  await selectAll(page)
  await page.getByRole("button", { name: "Add link", exact: true }).click()
  await page.getByRole("button", { name: "Radix", exact: true }).click()
  await expect(output(page)).toContainText("A weekend in Kyoto")
  await expect(output(page)).not.toContainText("Discard this")
  await expect(editor(page)).toContainText("A weekend in Kyoto")
  await expect(page.getByLabel("URL", { exact: true })).not.toBeVisible()
  await page.getByRole("button", { name: "Undo", exact: true }).click()
  await expect(output(page)).toContainText("A weekend in Kyoto")
  await expect(output(page)).not.toContainText("Discard this")
  await page.getByRole("button", { name: "React Aria", exact: true }).click()
  await page.getByRole("button", { name: "Base UI", exact: true }).click()
  await expect(editor(page)).toBeVisible()
  await expect(output(page)).toContainText("A weekend in Kyoto")
  await expect(output(page)).not.toContainText("Discard this")
  await expect(page.locator("code").first()).toContainText(
    "document-editor-base.json",
  )
})

for (const library of libraries) {
  test(`${library}: keyboard controls, dialog focus containment, and cancel`, async ({
    page,
  }) => {
    await start(page, library)
    await replaceText(page, "Keyboard text")
    await selectAll(page)
    const italic = page.getByRole("button", { name: "Italic", exact: true })
    await italic.focus()
    await page.keyboard.press("Space")
    await expect(output(page)).toContainText('"em"')
    await editor(page).focus()
    await page.getByRole("button", { name: "Add image", exact: true }).focus()
    await page.keyboard.press("Enter")
    await expect(page.getByLabel("Image URL")).toBeFocused()
    for (let count = 0; count < 9; count++) {
      await page.keyboard.press("Tab")
      await expect
        .poll(() =>
          page
            .getByRole("dialog")
            .evaluate((element) => element.contains(document.activeElement)),
        )
        .toBe(true)
    }
    await page.getByRole("button", { name: "Cancel", exact: true }).click()
    await expect(page.getByRole("dialog")).not.toBeVisible()
    await expect(editor(page)).toBeFocused()
    await expect(output(page)).not.toContainText('"_type": "image"')
    // Re-selecting the active library keeps the document and history session.
    await page.getByRole("button", { name: library, exact: true }).click()
    await expect(output(page)).toContainText("Keyboard text")
  })
}

test("switching also removes an image dialog", async ({ page }) => {
  await start(page, "React Aria")
  await page.getByRole("button", { name: "Add image", exact: true }).click()
  await page.keyboard.press("Escape")
  await page.getByRole("button", { name: "Radix", exact: true }).click()
  await expect(page.getByRole("dialog")).not.toBeVisible()
  await expect(output(page)).toContainText("A weekend in Kyoto")
  await expect(output(page)).not.toContainText("Discard this")
})

for (const library of libraries) {
  test(`${library}: Tab into the toolbar, arrow to Bold, and resume typing`, async ({
    page,
  }) => {
    await start(page, library)
    await replaceText(page, "Hello world")
    await selectAll(page)
    await expect
      .poll(() => page.evaluate(() => window.getSelection()?.toString()))
      .toBe("Hello world")

    await page
      .getByRole("button", { name: "Copy installation command" })
      .focus()
    await page.keyboard.press("Tab")
    const toolbar = page.getByRole("toolbar", { name: "Text formatting" })
    const bold = toolbar.getByRole("button", { name: "Bold", exact: true })
    await expect(toolbar.locator(":focus")).toHaveCount(1)
    // Base UI enters at the active alignment. React Aria enters at Undo.
    const arrow = library === "Base UI" ? "ArrowLeft" : "ArrowRight"
    const controlCount = await toolbar.locator("button").count()
    for (let step = 0; step < controlCount; step++) {
      if (await bold.and(toolbar.locator(":focus")).count()) break
      // Radix schedules the next focus target after the key event.
      const previous = await toolbar.locator(":focus").elementHandle()
      await page.keyboard.press(arrow)
      await page.waitForFunction(
        (element) => document.activeElement !== element,
        previous,
        { timeout: 1500 },
      )
      await previous?.dispose()
    }
    await expect(bold).toBeFocused()
    await page.keyboard.press("Space")
    await expect(editor(page)).toBeFocused()
    await expect(editor(page).locator("strong")).toHaveText("Hello world")
    await page.keyboard.type("again")
    await expect(editor(page)).toHaveText("again")
    await expect(editor(page).locator("strong")).toHaveText("again")

    await page.keyboard.press("Shift+Tab")
    await expect(toolbar.locator(":focus")).toHaveCount(1)
    await page.keyboard.press("Tab")
    await expect(editor(page)).toBeFocused()
  })
}
