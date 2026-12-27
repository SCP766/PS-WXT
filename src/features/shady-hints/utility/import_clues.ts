import { ClueEntry } from "@/src/types/clue-entry";
import { shadyHintsStorage } from "../utility/clue_storage";

const isText = (value: unknown): value is string =>
  typeof value === "string" && value.trim() !== "";

const textList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter(isText) : [];

/** Accepts 150000 or "$150,000". Anything unreadable means "unknown". */
function parseCost(value: unknown): number | null {
  const cost =
    typeof value === "string"
      ? parseFloat(value.replace(/[$,]/g, ""))
      : value;
  return typeof cost === "number" && Number.isFinite(cost) ? cost : null;
}

function parseClue(value: unknown, index: number): ClueEntry {
  const entry = (value ?? {}) as Record<string, unknown>;
  if (!isText(entry.clue) || !isText(entry.answer)) {
    throw new Error(`entry ${index + 1} needs both a clue and an answer.`);
  }
  return {
    clue: entry.clue,
    answer: entry.answer,
    location: textList(entry.location),
    cost: parseCost(entry.cost),
    drops: textList(entry.drops),
  };
}

/** Checks the whole file before saving, so a bad one changes nothing. */
export async function importClues(file: File): Promise<void> {
  let json: unknown;
  try {
    json = JSON.parse(await file.text());
  } catch {
    throw new Error("the file isn't valid JSON.");
  }
  if (!Array.isArray(json)) {
    throw new Error("the file isn't a list of clues.");
  }
  await shadyHintsStorage.mergeClueEntries(json.map(parseClue));
}
