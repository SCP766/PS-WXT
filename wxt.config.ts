import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  manifest: ({ browser, manifestVersion, mode, command }) => {
    return {
      manifestVersion: 3,
      name: "Prisonsnuggle",
      description: "Collection of QoL features for Prisonstruggle",
      version: "1.0.0",
      permissions: ["storage", "tabs"],
      web_accessible_resources: [
        {
          matches: ["<all_urls>"],
          resources: ["fonts/*"],
        },
      ],
      background: {
        type: "module",
      },
    };
  },
  vite: () => ({
    plugins: [tailwindcss()],
    define: {
      __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
    },
  }),
});
