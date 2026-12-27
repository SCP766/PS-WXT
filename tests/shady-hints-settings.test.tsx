import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import { settle } from "./helpers";

vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);

const click = async (target: Element | undefined | null): Promise<void> => {
  if (!target) throw new Error("Nothing to click");
  await act(async () => {
    target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await settle();
  });
};

const button = (text: string): Element | undefined =>
  [...document.querySelectorAll("button")].find((b) => b.textContent === text);

const field = (name: string): HTMLInputElement | null =>
  document.querySelector<HTMLInputElement>(`input[name="${name}"]`);

async function render(): Promise<void> {
  await fakeBrowser.storage.local.set({
    clue_answers: [
      { clue: "Old clue", answer: "Chain", location: [], cost: 5, drops: [] },
    ],
  });
  const { ShadyHintsSettingsPage } = await import(
    "@/src/features/shady-hints/pages/shady-hints-settings"
  );
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => {
    createRoot(host).render(<ShadyHintsSettingsPage />);
    await settle();
  });
}

test("Add Clue opens an empty form after an edit was cancelled", async () => {
  await render();
  await click(document.querySelector("tbody svg")?.parentElement);
  expect(field("clue")?.value).toBe("Old clue");

  await click(button("Cancel"));
  await click(button("Add Clue"));
  expect(field("clue")?.value).toBe("");
  expect(field("answer")?.value).toBe("");
});

test("Add Clue refuses a clue that's already saved", async () => {
  await render();
  await click(button("Add Clue"));

  const setValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;
  for (const [name, value] of [
    ["clue", "Old clue"],
    ["answer", "Rope"],
  ] as const) {
    const input = field(name);
    await act(async () => {
      setValue?.call(input, value);
      input?.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }
  await click(button("Add"));

  expect(document.body.textContent).toContain("This clue is already saved");
  const { clue_answers } = await fakeBrowser.storage.local.get("clue_answers");
  expect(clue_answers).toHaveLength(1);
});
