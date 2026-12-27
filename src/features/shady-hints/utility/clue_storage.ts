import type { ClueEntry } from "@/src/types/clue-entry";
import bundledClues from "../clues.json";
import { CLUE_ANSWERS_STORAGE_KEYS } from "../constants";
import { storage } from "@/src/utility/storage";
import { parseClues } from "./parse_clues";

export const shadyHintsStorage = {
  /**
   * Nothing is stored until the player changes the list, so until then they
   * get the built-in clues, including any that a later release adds.
   */
  async getClueAnswers(): Promise<Array<ClueEntry>> {
    return (
      (await storage.get<Array<ClueEntry>>(CLUE_ANSWERS_STORAGE_KEYS)) ??
      parseClues(bundledClues)
    );
  },

  async setClueAnswers(clueAnswers: Array<ClueEntry>): Promise<void> {
    await storage.set(CLUE_ANSWERS_STORAGE_KEYS, clueAnswers);
  },

  async addClueEntry(entry: ClueEntry): Promise<void> {
    const current = await this.getClueAnswers();
    await this.setClueAnswers([...current, entry]);
  },

  /** Adds new clues and overwrites saved ones that have the same text. */
  async mergeClueEntries(entries: Array<ClueEntry>): Promise<void> {
    const merged = new Map<string, ClueEntry>();
    for (const entry of await this.getClueAnswers()) {
      // Duplicates from older imports: the first one is the one players see.
      if (!merged.has(entry.clue)) merged.set(entry.clue, entry);
    }
    for (const entry of entries) merged.set(entry.clue, entry);
    await this.setClueAnswers([...merged.values()]);
  },

  async updateClueEntry(
    clue: string,
    updatedEntry: Partial<ClueEntry>
  ): Promise<void> {
    const current = await this.getClueAnswers();
    const updated = current.map((entry) =>
      entry.clue === clue ? { ...entry, ...updatedEntry } : entry
    );
    await this.setClueAnswers(updated);
  },

  async deleteClueEntry(clue: string): Promise<void> {
    const current = await this.getClueAnswers();
    const updated = current.filter((entry) => entry.clue !== clue);
    await this.setClueAnswers(updated);
  },
};
