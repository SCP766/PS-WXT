import { shadyHintsStorage } from "./clue_storage";
import { parseClues } from "./parse_clues";

/** Checks the whole file before saving, so a bad one changes nothing. */
export async function importClues(file: File): Promise<void> {
  let json: unknown;
  try {
    json = JSON.parse(await file.text());
  } catch {
    throw new Error("the file isn't valid JSON.");
  }
  await shadyHintsStorage.mergeClueEntries(parseClues(json));
}
