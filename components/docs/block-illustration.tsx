import {
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
  LinkIcon,
  ImageIcon,
  ListIcon,
  ListOrderedIcon,
  ChevronDownIcon,
  Undo2Icon,
  Redo2Icon,
} from "lucide-react"
import type { Block } from "@/lib/catalog"

function Marks() {
  return (
    <>
      <BoldIcon />
      <ItalicIcon />
      <LinkIcon />
    </>
  )
}

// These are decorative thumbnails. The destination page mounts the real editor.
export function BlockIllustration({ block }: { block: Block }) {
  const form = block === "form-editor"
  const document = block === "document-editor"
  const floating = block === "floating-editor"
  return (
    <div className="@container w-full max-w-72 text-left text-xs leading-5 select-none [&_svg]:size-3.5 [&_svg]:shrink-0">
      {form && <div className="mb-1.5 font-medium">Feedback</div>}
      <div className="overflow-hidden rounded-lg border bg-background shadow-xs">
        {!floating && (
          <div className="flex h-9 items-center gap-2 border-b px-3 @[17.5rem]:gap-3">
            {document && (
              <>
                <Undo2Icon />
                <Redo2Icon />
                <span className="flex items-center gap-1 text-[11px]">
                  H2
                  <ChevronDownIcon />
                </span>
                <span className="h-4 w-px shrink-0 bg-border" />
              </>
            )}
            <Marks />
            {document && (
              <>
                <ImageIcon />
                <ListIcon className="hidden @[15rem]:block" />
                <ListOrderedIcon className="hidden @[17.5rem]:block" />
              </>
            )}
          </div>
        )}
        <div className="px-3 py-3">
          {document ? (
            <>
              <div className="mb-1 text-base font-semibold tracking-tight">
                A weekend in Kyoto
              </div>
              <p>
                We started at <strong>Nishiki Market</strong> just as the shops
                opened.
              </p>
            </>
          ) : floating ? (
            <div className="flex flex-col items-center gap-1 py-2">
              <div className="flex items-center gap-3 rounded-md bg-foreground px-3 py-2 text-background shadow-sm">
                <BoldIcon />
                <ItalicIcon />
                <UnderlineIcon />
                <LinkIcon />
              </div>
              <p>
                Select{" "}
                <span className="bg-highlight px-px text-highlight-foreground">
                  a few words
                </span>{" "}
                to format.
              </p>
            </div>
          ) : form ? (
            <p className="text-muted-foreground">Share your thoughts…</p>
          ) : (
            <p>
              Could we move the <strong>design review</strong> to Thursday?
            </p>
          )}
        </div>
      </div>
      {form && (
        <div className="mt-2 flex items-center gap-3 text-[11px] font-medium">
          <span className="rounded-md bg-primary px-2.5 py-0.5 text-primary-foreground">
            Submit
          </span>{" "}
          Reset
        </div>
      )}
    </div>
  )
}
