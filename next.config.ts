import { withBotId } from "botid/next/config";
import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  headers: async () => [
    {
      source: "/:path*",
      headers: securityHeaders({
        posthogHost: process.env.NEXT_PUBLIC_POSTHOG_HOST,
        tagManager: process.env.NEXT_PUBLIC_GTM_ID,
        isDev: process.env.NODE_ENV === "development",
      }),
    },
  ],
};

export default withBotId(nextConfig);
