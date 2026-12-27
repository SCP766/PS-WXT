import { act, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import { settle } from "./helpers";

vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);

/** Renders with storage held back, as when the player is quicker than it. */
async function renderBeforeStorage(
  element: ReactElement,
): Promise<() => Promise<void>> {
  const { local } = fakeBrowser.storage;
  const get = local.get.bind(local);
  let release = (): void => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(local, "get").mockImplementation(async (keys) => {
    const result = await get(keys);
    await held;
    return result;
  });

  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(element));
  return () =>
    act(async () => {
      release();
      await settle();
    });
}

test("a switch clicked while loading never disagrees with what's saved", async () => {
  const { PSFeatureToggle } = await import("@/src/components/feature-toggle");
  const finishLoading = await renderBeforeStorage(
    <PSFeatureToggle label="Feature" storageKey="flag" />,
  );
  const checkbox = document.querySelector<HTMLInputElement>("input");

  await act(async () => {
    checkbox?.click();
    await settle();
  });
  await finishLoading();
  const { flag } = await fakeBrowser.storage.local.get("flag");
  expect(checkbox?.checked).toBe(Boolean(flag));

  await act(async () => {
    checkbox?.click();
    await settle();
  });
  expect(checkbox?.checked).toBe(true);
  expect(await fakeBrowser.storage.local.get("flag")).toEqual({ flag: true });
});

test("the PMC rate can't be edited until the saved one is shown", async () => {
  await fakeBrowser.storage.local.set({ pmcCalcPointPerAwake: 20 });
  const { PmcCalcSettingsPage } = await import(
    "@/src/features/pmc-calc/pages/pmc-calc-settings"
  );
  const finishLoading = await renderBeforeStorage(<PmcCalcSettingsPage />);
  const input = document.querySelector<HTMLInputElement>("input");
  expect(input?.disabled).toBe(true);

  await finishLoading();
  expect(input?.disabled).toBe(false);
  expect(input?.value).toBe("20");
});
