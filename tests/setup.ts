import { beforeEach, vi } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";

// jsdom has no layout or animation engine, so it leaves these two out.
Object.defineProperty(HTMLElement.prototype, "innerText", {
  configurable: true,
  get(this: HTMLElement): string {
    return this.textContent ?? "";
  },
});
Element.prototype.animate = vi.fn();

beforeEach(() => {
  vi.restoreAllMocks();
  fakeBrowser.reset();
  vi.resetModules();
  document.body.innerHTML = "";
  for (const key of Object.keys(document.body.dataset)) {
    delete document.body.dataset[key];
  }
});
