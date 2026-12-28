import type { NextConfig } from "next";

// cacheComponents dan partialPrefetching (bawaan create-next-app) sengaja tidak dipakai:
// kerangka halaman akan terkirim dengan status 200 sebelum forbidden() sempat memberi status 403.
const nextConfig: NextConfig = {
  experimental: { authInterrupts: true },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
