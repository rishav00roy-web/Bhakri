import type { NextConfig } from "next";

const config: NextConfig = {
  // Every page is static, so `next build` also writes a plain copy to `out/` that any host can serve.
  output: "export",
  images: { unoptimized: true },
};

export default config;
