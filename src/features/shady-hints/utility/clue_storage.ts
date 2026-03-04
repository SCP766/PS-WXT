import { ClueEntry } from "@/src/types/clue-entry";
import {
  SHADY_HINTS_STORAGE_KEYS,
  CLUE_ANSWERS_STORAGE_KEYS,
} from "../constants";
import { storage } from "@/src/utility/storage";

export const shadyHintsStorage = {
  async getEnabled(): Promise<boolean> {
    return (await storage.get<boolean>(SHADY_HINTS_STORAGE_KEYS)) ?? false;
  },

  async setEnabled(enabled: boolean): Promise<void> {
    await storage.set(SHADY_HINTS_STORAGE_KEYS, enabled);
  },

  async getClueAnswers(): Promise<Array<ClueEntry>> {
    return (
      (await storage.get<Array<ClueEntry>>(CLUE_ANSWERS_STORAGE_KEYS)) ?? []
    );
  },

  async setClueAnswers(clueAnswers: Array<ClueEntry>): Promise<void> {
    await storage.set(CLUE_ANSWERS_STORAGE_KEYS, clueAnswers);
  },

  async addClueEntry(entry: ClueEntry): Promise<void> {
    const current = await this.getClueAnswers();
    await this.setClueAnswers([...current, entry]);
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
