import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  manifest: ({ browser }) => {
    return {
      name: "Prisonsnuggle",
      description: "Collection of QoL features for Prisonstruggle",
      version: process.env.npm_package_version ?? "1.0.0",
      permissions: ["storage"],
      ...(browser === "firefox" && {
        browser_specific_settings: {
          gecko: {
            id: "prisonsnuggle@SCP766",
            strict_min_version: "140.0",
            data_collection_permissions: {
              required: ["none"],
              optional: [],
            },
          },
        },
      }),
    };
  },
  vite: () => ({
    plugins: [tailwindcss()],
    define: {
      __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
    },
  }),
});
