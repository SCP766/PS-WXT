import { fakeBrowser } from "wxt/testing/fake-browser";

/** Long enough for storage events and the async work behind them to finish. */
export const settle = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 20));

/** Flips a feature the way the popup does: by writing its storage key. */
export async function toggle(key: string, enabled: boolean): Promise<void> {
  await fakeBrowser.storage.local.set({ [key]: enabled });
  await settle();
}

export function query<T extends Element = HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}
