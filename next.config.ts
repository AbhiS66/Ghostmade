import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    resolveAlias: { "@/db": "./db/next.ts" },
  },
};

export default nextConfig;
