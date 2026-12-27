import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { test as base, chromium, type Page } from "@playwright/test";
import { gamePageHtml } from "./game-pages";

// The real API, for code that runs inside the extension's pages.
declare const chrome: typeof browser;

const EXTENSION_PATH = resolve(".output/chrome-mv3");

/** Chromium derives an unpacked extension's ID from the folder it's in. */
function extensionId(): string {
  const path = Buffer.from(
    EXTENSION_PATH,
    process.platform === "win32" ? "utf16le" : "utf8",
  );
  return [...createHash("sha256").update(path).digest("hex").slice(0, 32)]
    .map((digit) => String.fromCharCode(97 + parseInt(digit, 16)))
    .join("");
}

type Stored = Record<string, unknown>;

interface Extension {
  /** Opens one of the extension's own pages, such as "popup.html". */
  open: (path: string) => Promise<Page>;
  store: (items: Stored) => Promise<void>;
  stored: () => Promise<Stored>;
  /** The game pages the extension runs on, from its manifest. */
  gamePages: () => Promise<string[]>;
}

interface Fixtures {
  extension: Extension;
}

export const test = base.extend<Fixtures>({
  // A new browser profile per test, with the game's sites answered locally.
  // Starting and closing it is slow on a busy computer, so that has its own
  // time limit and doesn't use up the test's.
  context: [
    async ({}, use) => {
      const context = await chromium.launchPersistentContext("", {
        channel: "chromium",
        args: [
          `--disable-extensions-except=${EXTENSION_PATH}`,
          `--load-extension=${EXTENSION_PATH}`,
        ],
      });
      await context.route(
        (url) => url.protocol.startsWith("http"),
        (route) => {
          const { pathname } = new URL(route.request().url());
          return pathname.endsWith(".php")
            ? route.fulfill({
                contentType: "text/html",
                body: gamePageHtml(pathname),
              })
            : route.fulfill({ status: 404 });
        },
      );
      await use(context);
      await context.close();
    },
    { scope: "test", timeout: 60_000 },
  ],

  extension: async ({ context }, use) => {
    const open = async (path: string): Promise<Page> => {
      const page = await context.newPage();
      await page.goto(`chrome-extension://${extensionId()}/${path}`);
      return page;
    };
    const storage = await open("popup.html");
    await use({
      open,
      store: (items) =>
        storage.evaluate((i) => chrome.storage.local.set(i), items),
      stored: () => storage.evaluate(() => chrome.storage.local.get()),
      gamePages: () =>
        storage.evaluate(() =>
          (chrome.runtime.getManifest().content_scripts ?? []).flatMap(
            (script) => script.matches ?? [],
          ),
        ),
    });
  },
});

export { expect } from "@playwright/test";
