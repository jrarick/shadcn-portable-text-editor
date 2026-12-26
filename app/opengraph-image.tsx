import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"
import { logoPath, socialImage } from "@/lib/brand"

export const alt = socialImage.alt
export const size = { width: socialImage.width, height: socialImage.height }
export const contentType = "image/png"

const ink = "#171717"
const yellow = "#ffe37c"

function Canvas() {
  return (
    <svg
      width="1200"
      height="630"
      viewBox="0 0 1200 630"
      style={{ position: "absolute", inset: 0 }}
    >
      <defs>
        <pattern id="dot" width="30" height="30" patternUnits="userSpaceOnUse">
          <circle cx="15" cy="15" r="1.25" fill="#d0cec6" />
        </pattern>
        <radialGradient id="fade">
          <stop offset="0.52" stopColor="#faf9f6" />
          <stop offset="1" stopColor="#faf9f6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#dot)" />
      <ellipse cx="600" cy="315" rx="630" ry="350" fill="url(#fade)" />
      <path
        stroke="#999791"
        strokeWidth="2"
        d="M45 36v18M36 45h18M1155 36v18M1146 45h18M45 576v18M36 585h18M1155 576v18M1146 585h18"
      />
    </svg>
  )
}

function Toolbar() {
  return (
    <div
      style={{
        display: "flex",
        position: "absolute",
        top: 144,
        left: 767,
        background: ink,
        borderRadius: 18,
        boxShadow: "0px 9px 18px rgba(0,0,0,0.19)",
      }}
    >
      <svg width="306" height="70" viewBox="0 0 306 70">
        <rect x="126" y="10" width="50" height="50" rx="10" fill="#3c3b38" />
        <g
          stroke="white"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeWidth="3.6"
        >
          <path
            strokeWidth="4.6"
            d="M32 23h9a6 6 0 010 12h-9zm0 12h11a6 6 0 010 12H32z"
          />
          <path d="M93 23h14m-24 24h14m3-24L90 47" />
          <path
            stroke={yellow}
            d="M156 22l-14 14 9 9 14-14m-21 8-5 5m-1 5h25"
          />
          <path
            strokeWidth="2.8"
            d="M217 32l7-7a8 8 0 0111 11l-6 6m-5-3-6 6a8 8 0 01-11-11l5-5m3 12 12-12"
          />
        </g>
        <path d="M191 17v36" stroke="#535353" strokeWidth="2" />
        <g fill="white">
          <circle cx="262" cy="35" r="2.8" />
          <circle cx="272" cy="35" r="2.8" />
          <circle cx="282" cy="35" r="2.8" />
        </g>
      </svg>
    </div>
  )
}

export default async function OpenGraphImage() {
  const fonts = join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans")
  const [regular, semibold] = await Promise.all([
    readFile(join(fonts, "Geist-Regular.ttf")),
    readFile(join(fonts, "Geist-SemiBold.ttf")),
  ])
  return new ImageResponse(
    <div
      style={{
        ...size,
        display: "flex",
        flexDirection: "column",
        background: "#faf9f6",
        color: ink,
        fontFamily: "Geist",
        alignItems: "center",
      }}
    >
      <Canvas />
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 247,
          alignItems: "center",
          fontSize: 128,
          fontWeight: 600,
          letterSpacing: "-6px",
          lineHeight: 1,
        }}
      >
        <svg
          width="112"
          height="112"
          viewBox="0 0 24 24"
          style={{ marginRight: 20 }}
        >
          <path d={logoPath} fill={ink} />
        </svg>
        Portable
        <div
          style={{
            display: "flex",
            marginLeft: 21,
            padding: "3px 19px 3px 13px",
            backgroundColor: yellow,
            borderLeft: "4px solid #ca8b00",
            borderRight: "4px solid #ca8b00",
          }}
        >
          Text
          <div
            style={{
              position: "absolute",
              left: -11,
              top: -14,
              width: 18,
              height: 18,
              borderRadius: 9,
              backgroundColor: "#ca8b00",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: -11,
              bottom: -14,
              width: 18,
              height: 18,
              borderRadius: 9,
              backgroundColor: "#ca8b00",
            }}
          />
        </div>
      </div>
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 406,
          fontSize: 80,
          letterSpacing: "-3.5px",
          lineHeight: 1,
          color: "#696866",
        }}
      >
        for shadcn/ui
      </div>
      <Toolbar />
    </div>,
    {
      ...size,
      fonts: [
        { name: "Geist", data: regular, weight: 400 },
        { name: "Geist", data: semibold, weight: 600 },
      ],
    },
  )
}
