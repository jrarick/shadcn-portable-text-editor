import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Keep Markdown rewrites local even on IP-based hosts. Next's URL
  // normalization otherwise turns loopback addresses into "localhost".
  skipProxyUrlNormalize: true,
  async headers() {
    return [
      {
        source: "/r/:path*",
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      },
    ]
  },
  // Keep the idle badge clear of the documentation sidebar and mobile previews.
  devIndicators: false,
}

export default nextConfig
