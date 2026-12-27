import { defineConfig } from "vitest/config";
import { WxtVitest } from "wxt/testing/vitest-plugin";

export default defineConfig({
  plugins: [WxtVitest()],
  resolve: {
    alias: [
      // The full "wxt/testing" entry loads esbuild, which can't run in jsdom.
      { find: /^wxt\/testing$/, replacement: "wxt/testing/fake-browser" },
    ],
  },
  test: {
    environment: "jsdom",
    environmentOptions: { jsdom: { url: "https://jailstruggle.com/boss.php" } },
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
  },
});
