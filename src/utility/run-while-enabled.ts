import { storage } from "./storage";

export type Cleanup = () => void;

/**
 * Runs `enable` while the feature's storage flag is on. The popup writes that
 * flag, so toggling applies to pages that are already open. `enable` returns
 * the function that undoes everything it did to the page.
 */
export async function runWhileEnabled(
  storageKey: string,
  enable: () => Cleanup | Promise<Cleanup>,
): Promise<void> {
  let cleanup: Cleanup | undefined;
  let queue: Promise<void> = Promise.resolve();

  // Queued, so a quick off-and-on can't overlap an `enable` still loading.
  const apply = (enabled: boolean): Promise<void> => {
    queue = queue
      .then(async () => {
        if (enabled === Boolean(cleanup)) return;
        if (enabled) {
          cleanup = await enable();
        } else {
          cleanup?.();
          cleanup = undefined;
        }
      })
      .catch((error: unknown) => {
        console.error(`[prisonsnuggle] ${storageKey} failed:`, error);
      });
    return queue;
  };

  browser.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[storageKey]) return;
    void apply(Boolean(changes[storageKey].newValue));
  });

  await apply(Boolean(await storage.get<boolean>(storageKey)));
}
