import { describe, it, expect, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import {
  PortableTextContent,
  PortableTextEditor,
  type PortableTextValue,
} from "@/registry/shared/editor"
import { documentSample } from "@/lib/samples"
import {
  validateImageSource,
  validateLinkDestination,
} from "@/registry/shared/validation"

describe("editor core", () => {
  it("provides the renderers and list provider without a toolbar", async () => {
    render(
      <PortableTextEditor initialValue={documentSample}>
        <PortableTextContent aria-label="Article" />
      </PortableTextEditor>,
    )
    const field = await screen.findByRole("textbox", { name: "Article" })
    await waitFor(() =>
      expect(field.querySelector("h2")?.textContent).toBe("A weekend in Kyoto"),
    )
    expect(field.querySelector("mark")?.textContent).toBe("matcha")
    expect(field.querySelector("blockquote")).toBeTruthy()
    expect(screen.queryByRole("toolbar")).toBeNull()
  })

  it("reports unsupported blocks and never emits a partial document", async () => {
    const onChange = vi.fn()
    const onInvalidValue = vi.fn()
    const original: PortableTextValue = [
      documentSample[0],
      { _type: "unsupported", _key: "custom", text: "Keep me" },
      documentSample[1],
    ]
    render(
      <PortableTextEditor
        initialValue={original}
        onChange={onChange}
        onInvalidValue={onInvalidValue}
      >
        <PortableTextContent />
      </PortableTextEditor>,
    )
    await screen.findByRole("alert")
    expect(onInvalidValue).toHaveBeenCalledWith(
      expect.objectContaining({ type: "invalid value", value: original }),
    )
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.queryByRole("textbox")).toBeNull()
  })
})

describe("web destinations", () => {
  it.each([
    "ftp://host.test",
    "//example.org",
    "https://a:b@example.org",
    "https://user@example.org",
    "https://example.com/a b",
    "https://example.com\\bad",
    "https:///abc",
    "http://",
    "data:text/html,x",
    "https://example.\norg",
  ])("rejects %j", (url) => {
    expect(validateLinkDestination(url)).toBeNull()
    expect(validateImageSource(url)).toBeNull()
  })
  it("keeps queries, fragments and Unicode intact", () => {
    const url = "https://example.org/日本?key=1&name=hello%20world#title"
    expect(validateLinkDestination(" " + url + " ")).toBe(url)
  })
})
