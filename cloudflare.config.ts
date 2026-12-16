import { defineConfig } from "cf/config";

export default defineConfig({
  accountId: "d12c4744e165f72c183c81f97a4c346a",
  worker: {
    name: "nulltty-dev",
    compatibilityDate: "2026-12-16",
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
    domains: ["nulltty.dev", "www.nulltty.dev"],
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
  },
});
