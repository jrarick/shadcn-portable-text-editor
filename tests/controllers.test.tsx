import { describe, it, expect, vi, beforeEach } from "vitest"
import { act, renderHook } from "@testing-library/react"
import {
  validateImageSource,
  validateLinkDestination,
} from "@/registry/shared/validation"
import { isEditorInteraction } from "@/registry/shared/dismissal"

// Exercise feature state machines with the SDK boundary controlled; actual editing
// and DOM selection are tested separately in the three browser variants.
const sdk = vi.hoisted(() => ({
  selection: null as unknown,
  annotations: [] as {
    at: unknown
    value: { href: string; openInNewTab: boolean }
  }[],
  images: [] as {
    at: unknown
    value: { src: string; alt: string; caption: string }
  }[],
  selectedBlocks: [] as unknown[],
  selectionListener: null as null | ((event: { selection: unknown }) => void),
  send: vi.fn(),
  buttonSend: vi.fn(),
  popoverSend: vi.fn(),
  element: null as Element | null,
}))
vi.mock("@portabletext/editor", () => ({
  useEditor: () => ({
    getSnapshot: () => ({}),
    send: sdk.send,
    on: (_name: string, listener: typeof sdk.selectionListener) => {
      sdk.selectionListener = listener
      return { unsubscribe() {} }
    },
    registerBehavior: () => () => {},
    dom: { getEditorElement: () => sdk.element },
  }),
  useEditorSelector: (_editor: unknown, selector: () => unknown) => selector(),
}))
vi.mock("@portabletext/editor/selectors", () => ({
  getSelection: () => sdk.selection,
  getSelectionText: () => (sdk.selection ? "Hello link" : ""),
  getSelectedTextBlocks: () => sdk.selectedBlocks,
  getActiveAnnotations: () => sdk.annotations,
  getFirstBlock: () => undefined,
  getFocusBlockObject: () => undefined,
  getSelectionEndBlock: () => undefined,
}))
vi.mock("@portabletext/toolbar", () => ({
  useToolbarSchema: () => ({
    annotations: [{ name: "link" }],
    blockObjects: [{ name: "image" }],
  }),
  useAnnotationButton: () => ({
    send: sdk.buttonSend,
    snapshot: { matches: () => false },
  }),
  useBlockObjectButton: () => ({
    send: sdk.buttonSend,
    snapshot: { matches: () => false },
  }),
  useAnnotationPopover: () => ({
    send: sdk.popoverSend,
    snapshot: {
      context: { annotations: sdk.annotations, elementRef: { current: null } },
    },
  }),
  useBlockObjectPopover: () => ({
    send: sdk.popoverSend,
    snapshot: {
      context: { blockObjects: sdk.images, elementRef: { current: null } },
    },
  }),
}))
import { useLinkController } from "@/registry/shared/links"
import { useImageController } from "@/registry/shared/images"

const selection = {
  anchor: {
    path: [{ _key: "block" }, "children", { _key: "span" }],
    offset: 0,
  },
  focus: { path: [{ _key: "block" }, "children", { _key: "span" }], offset: 5 },
}
beforeEach(() => {
  vi.clearAllMocks()
  sdk.selection = selection
  sdk.annotations = []
  sdk.images = []
  sdk.selectedBlocks = [{}]
  sdk.selectionListener = null
  sdk.element = document.createElement("div")
})
describe("URL validation", () => {
  it.each([
    "javascript:alert(1)",
    "data:image/png;base64,abc",
    "https://user:secret@example.com",
    "https://bad host",
    "https://example.com\\evil",
    "broken",
  ])("rejects %s without throwing", (value) => {
    expect(validateLinkDestination(value)).toBeNull()
    expect(validateImageSource(value)).toBeNull()
  })
  it("trims supported hosted URLs", () => {
    expect(validateLinkDestination(" https://example.com/path ")).toBe(
      "https://example.com/path",
    )
  })
})
it("only pointer/focus interactions inside the editor defer dismissal", () => {
  const element = document.createElement("div")
  const target = document.createElement("span")
  element.append(target)
  expect(
    isEditorInteraction(element, { reason: "outside-pointer", target }),
  ).toBe(true)
  expect(isEditorInteraction(element, { reason: "focus-leave", target })).toBe(
    true,
  )
  expect(isEditorInteraction(element, { reason: "escape", target })).toBe(false)
  expect(
    isEditorInteraction(element, {
      reason: "outside-pointer",
      target: document.body,
    }),
  ).toBe(false)
})
it("link drafts retain saved selections across blur and invalidate on selection change", () => {
  const { result, rerender } = renderHook(useLinkController)
  act(() => result.current.startEdit())
  expect(result.current.session?.selection).toEqual(selection)
  rerender() // Blur without a selection event leaves the saved session intact.
  expect(result.current.session).not.toBeNull()
  act(() => {
    sdk.selection = { ...selection, focus: { ...selection.focus, offset: 8 } }
    sdk.selectionListener?.({ selection: sdk.selection })
  })
  rerender()
  expect(result.current.session).toBeNull()
})
it("link save restores the original selection before adding", () => {
  const { result } = renderHook(useLinkController)
  act(() => result.current.startEdit())
  act(() => result.current.save("https://example.com", true))
  expect(sdk.send.mock.calls[0][0]).toEqual({ type: "select", at: selection })
  expect(sdk.buttonSend).toHaveBeenCalledWith({
    type: "add",
    annotation: { value: { href: "https://example.com", openInNewTab: true } },
  })
  expect(result.current.session).toBeNull()
})
it("editing an existing link retains its target path", () => {
  const at = [{ _key: "block" }, "markDefs", { _key: "link" }]
  sdk.annotations = [
    { at, value: { href: "https://old.example", openInNewTab: false } },
  ]
  const { result } = renderHook(useLinkController)
  act(() => result.current.startEdit())
  act(() => result.current.save("https://new.example", true))
  expect(sdk.popoverSend).toHaveBeenCalledWith({
    type: "edit",
    at,
    props: { href: "https://new.example", openInNewTab: true },
  })
})
it("Escape restores focus while editor pointer dismissal leaves the next selection alone", () => {
  const { result } = renderHook(useLinkController)
  act(() => result.current.startEdit())
  act(() => result.current.dismiss({ reason: "escape" }))
  expect(sdk.send).toHaveBeenCalledWith({ type: "focus" })
  sdk.send.mockClear()
  act(() => result.current.startEdit())
  act(() =>
    result.current.dismiss({ reason: "outside-pointer", target: sdk.element }),
  )
  expect(sdk.send).not.toHaveBeenCalled()
})
it("image insertion uses the saved session selection", () => {
  const { result } = renderHook(useImageController)
  act(() => result.current.startEdit())
  expect(result.current.session?.selection).toEqual(selection)
  const value = {
    src: "https://example.com/image.png",
    alt: "Alt",
    caption: "Caption",
  }
  act(() => result.current.save(value))
  expect(sdk.send).toHaveBeenCalledWith({ type: "select", at: selection })
  expect(sdk.buttonSend).toHaveBeenCalledWith({
    type: "insert",
    value,
    placement: "after",
  })
  expect(result.current.session).toBeNull()
})
it("image editing updates the captured target instead of inserting", () => {
  const at = [{ _key: "image" }]
  sdk.images = [
    {
      at,
      value: { src: "https://old.example/a.png", alt: "Old", caption: "Old" },
    },
  ]
  const { result } = renderHook(useImageController)
  act(() => result.current.startEdit())
  const value = { src: "https://new.example/a.png", alt: "New", caption: "New" }
  act(() => result.current.save(value))
  expect(sdk.popoverSend).toHaveBeenCalledWith({
    type: "edit",
    at,
    props: value,
  })
  expect(sdk.buttonSend).not.toHaveBeenCalledWith(
    expect.objectContaining({ type: "insert" }),
  )
})
