import { existsSync, readFileSync, writeFileSync } from "node:fs";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import type { AstroIntegration } from "astro";
import { defineConfig, fontProviders } from "astro/config";

// The cheatsheets page's old address. public/_redirects cannot be conditional, and this rule must
// not exist while /resources does not. It goes first because splat rules come last.
const cheatsheetsRedirect: AstroIntegration = {
  name: "cheatsheets-redirect",
  hooks: {
    "astro:build:done": ({ dir }) => {
      if (!existsSync(new URL("resources.html", dir))) return;
      const file = new URL("_redirects", dir);
      writeFileSync(file, `/cheatsheets /resources 301\n${readFileSync(file, "utf8")}`);
    },
  },
};

export default defineConfig({
  site: "https://tiencheng.dev",
  // Cloudflare serves /cv from cv.html; keep URLs, canonicals and the sitemap slash-free.
  trailingSlash: "never",
  // Inline the (small) stylesheet so first paint does not wait on a CSS request.
  build: { format: "file", inlineStylesheets: "always" },
  compressHTML: true,
  integrations: [sitemap({ filter: (page) => !page.endsWith("/404") }), cheatsheetsRedirect],
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Source Serif 4",
      cssVariable: "--font-serif",
      fallbacks: ["Georgia", "serif"],
      options: {
        variants: [
          {
            weight: "200 900",
            style: "normal",
            src: ["./src/assets/fonts/source-serif-4-latin-opsz-normal.woff2"],
          },
          {
            weight: "200 900",
            style: "italic",
            src: ["./src/assets/fonts/source-serif-4-latin-opsz-italic.woff2"],
          },
        ],
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
    // Vite replaces its default deny list when configured. Keep those protections too.
    server: {
      fs: {
        deny: [
          ".env",
          ".env.*",
          "*.{crt,pem,key,p12,pfx,cer,der}",
          ".npmrc",
          ".yarnrc.yml",
          "**/.git/**",
          "**/cheatsheet-pdfs/**",
        ],
      },
    },
  },
});
