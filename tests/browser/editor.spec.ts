import { test, expect, type Page } from "@playwright/test"

const libraries = ["Base UI", "Radix", "React Aria"]
const editor = (page: Page) =>
  page.getByRole("textbox", { name: "Portable Text editor" })
const output = (page: Page) => page.getByTestId("portable-text-json")
async function selectAll(page: Page) {
  await editor(page).focus()
  await page.keyboard.press("ControlOrMeta+a")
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
    await editor(page).fill("Hello editor")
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
  })
  test(`${library}: link validation, save, edit, remove, and Escape`, async ({
    page,
  }) => {
    await start(page, library)
    await editor(page).fill("Link text")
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
  test(`${library}: image dialog, editing, removal, and focus`, async ({
    page,
  }) => {
    await start(page, library)
    await page.route("https://example.com/image.png", (route) =>
      route.fulfill({
        contentType: "image/png",
        body: Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3ioAAAAASUVORK5CYII=",
          "base64",
        ),
      }),
    )
    await page.getByRole("button", { name: "Add image", exact: true }).click()
    await expect(page.getByRole("dialog")).toBeVisible()
    await page.getByLabel("Image URL").fill("https://example.com/image.png")
    await page.getByLabel("Alt text (optional)").fill("Example")
    await page.getByLabel("Caption (optional)").fill("Original caption")
    await page.getByRole("button", { name: "Save", exact: true }).click()
    await expect(output(page)).toContainText('"_type": "image"')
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
  await editor(page).fill("Discard this")
  await selectAll(page)
  await page.getByRole("button", { name: "Add link", exact: true }).click()
  await page.getByRole("button", { name: "Radix", exact: true }).click()
  await expect(output(page)).toHaveText("[]")
  await expect(editor(page)).toHaveText("Start writing...")
  await expect(page.getByLabel("URL", { exact: true })).not.toBeVisible()
  await page.getByRole("button", { name: "Undo", exact: true }).click()
  await expect(output(page)).toHaveText("[]")
  await page.getByRole("button", { name: "React Aria", exact: true }).click()
  await page.getByRole("button", { name: "Base UI", exact: true }).click()
  await expect(editor(page)).toBeVisible()
  await expect(output(page)).toHaveText("[]")
  await expect(page.locator("code").first()).toContainText(
    "document-editor-base.json",
  )
})

for (const library of libraries) {
  test(`${library}: keyboard controls, dialog focus containment, and cancel`, async ({
    page,
  }) => {
    await start(page, library)
    await editor(page).fill("Keyboard text")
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
  await expect(output(page)).toHaveText("[]")
})

for (const library of ["Base UI", "React Aria"]) {
  test(`${library}: Tab into the toolbar, arrow to Bold, and resume typing`, async ({
    page,
  }) => {
    await start(page, library)
    await editor(page).fill("Hello world")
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
      await page.keyboard.press(arrow)
      if (await bold.and(toolbar.locator(":focus")).count()) break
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
