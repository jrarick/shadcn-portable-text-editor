"use client"
import { useState } from "react"
import { ImageIcon } from "lucide-react"
import type { BlockObjectRenderProps } from "@portabletext/editor"
import type { ImageValue } from "./schema"
import { validateImageSource } from "./validation"
export function readImage(value: Record<string, unknown>): ImageValue {
  return {
    src: typeof value.src === "string" ? value.src : "",
    alt: typeof value.alt === "string" ? value.alt : "",
    caption: typeof value.caption === "string" ? value.caption : "",
  }
}

export function ImageDisplay({
  src,
  alt,
  preview = false,
}: {
  src: string
  alt: string
  preview?: boolean
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  )
  const valid = validateImageSource(src)
  return (
    <div
      className={
        preview
          ? "flex h-48 items-center justify-center overflow-hidden rounded-md bg-muted/50"
          : "overflow-hidden rounded-md bg-muted/50"
      }
    >
      {(!valid || status !== "loaded") && (
        <div
          className="flex min-h-24 items-center justify-center gap-2 p-4 text-sm text-muted-foreground"
          role="status"
        >
          <ImageIcon aria-hidden="true" />
          {preview && !src
            ? "Image preview"
            : !valid || status === "error"
              ? "Image could not be loaded"
              : "Loading image…"}
        </div>
      )}
      {valid && status !== "error" && (
        <img
          src={valid}
          alt={alt}
          className={
            preview
              ? "block max-h-48 w-full object-contain"
              : "block h-auto max-h-[60dvh] w-full object-contain"
          }
          hidden={status !== "loaded"}
          referrerPolicy="no-referrer"
          draggable={false}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
        />
      )}
    </div>
  )
}

export function PortableTextImageBlock({
  attributes,
  children,
  node,
  selected,
}: BlockObjectRenderProps) {
  const image = readImage(node)
  return (
    <div {...attributes} className="my-3 first:mt-0">
      {children}
      <figure
        contentEditable={false}
        className="rounded-lg p-1 data-selected:ring-2 data-selected:ring-ring"
        data-selected={selected || undefined}
      >
        <ImageDisplay key={image.src} src={image.src} alt={image.alt} />
        {image.caption && (
          <figcaption className="mt-2 text-center text-sm text-muted-foreground">
            {image.caption}
          </figcaption>
        )}
      </figure>
    </div>
  )
}
