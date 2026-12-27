import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import type { ClueEntry } from "@/src/types/clue-entry";
import { query, settle, toggle } from "./helpers";

const PAGE = `<div class="clueContainer"><div class="clue"><b>1.</b><span>A blunt
  weapon</span></div></div>`;

const clue = (overrides: Partial<ClueEntry> = {}): ClueEntry => ({
  clue: "A blunt weapon",
  answer: "Chain",
  location: ["Utah"],
  cost: 150000,
  drops: [],
  ...overrides,
});

async function start(enabled: boolean, clues: ClueEntry[]): Promise<void> {
  document.body.innerHTML = PAGE;
  await fakeBrowser.storage.local.set({
    shadyHintsEnabled: enabled,
    clue_answers: clues,
  });
  const { setup } = await import(
    "@/src/features/shady-hints/content-scripts/shady-hints"
  );
  await setup();
  await settle();
}

const importJson = async (value: unknown): Promise<void> => {
  const { importClues } = await import(
    "@/src/features/shady-hints/utility/import_clues"
  );
  await importClues(new File([JSON.stringify(value)], "clues.json"));
};

const storedClues = async (): Promise<ClueEntry[]> =>
  ((await fakeBrowser.storage.local.get("clue_answers")).clue_answers ??
    []) as ClueEntry[];

test("shows the answer when it's turned on with the page already open", async () => {
  await start(false, [clue()]);
  expect(document.querySelector(".injectedAnswer")).toBeNull();

  await toggle("shadyHintsEnabled", true);
  expect(query(".injectedAnswer").textContent).toBe("Chain");
});

test("turning it off removes the answer and restores the clue", async () => {
  await start(false, [clue()]);
  const before = document.body.innerHTML;
  await toggle("shadyHintsEnabled", true);
  await toggle("shadyHintsEnabled", false);
  expect(document.body.innerHTML).toBe(before);
});

test("a shared clue file can't inject HTML through the tooltip", async () => {
  await start(true, [clue({ location: ["<img src=x onerror=x()>"] })]);
  const tooltip = query(".injectedAnswer").getAttribute("data-tippy-content");
  expect(tooltip).toContain("&lt;img src=x onerror=x()&gt;");
  expect(tooltip).not.toContain("<img");
});

test("importing the same file twice doesn't duplicate clues", async () => {
  const file = [{ ...clue(), cost: "$150,000" }];
  await importJson(file);
  await importJson(file);
  expect(await storedClues()).toEqual([clue()]);
});

test("importing updates a clue that's already saved and keeps the rest", async () => {
  await fakeBrowser.storage.local.set({
    clue_answers: [clue({ answer: "Wrong" }), clue({ clue: "Mine" })],
  });
  await importJson([clue()]);
  expect(await storedClues()).toEqual([clue(), clue({ clue: "Mine" })]);
});

test.each([
  ["an entry that isn't a clue", [clue(), null]],
  ["an entry with no answer", [clue(), { clue: "Half" }]],
  ["something that isn't a list", { clue: "A blunt weapon" }],
])("importing %s changes nothing", async (_name, value) => {
  await expect(importJson(value)).rejects.toThrow();
  expect(await storedClues()).toEqual([]);
});

test("the clue file that ships with the extension imports completely", async () => {
  const bundled = JSON.parse(readFileSync("public/clue.json", "utf8"));
  await importJson(bundled);
  expect(await storedClues()).toHaveLength(bundled.length);
});

test("an unreadable cost is stored as unknown", async () => {
  await importJson([{ ...clue(), cost: "N/A" }]);
  expect(await storedClues()).toEqual([clue({ cost: null })]);
});
