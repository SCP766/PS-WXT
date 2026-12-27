import type { ClueEntry } from "@/src/types/clue-entry";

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

/** Throws if any entry is unusable, so a bad file is refused as a whole. */
export function parseClues(json: unknown): ClueEntry[] {
  if (!Array.isArray(json)) {
    throw new Error("the file isn't a list of clues.");
  }
  return json.map(parseClue);
}
