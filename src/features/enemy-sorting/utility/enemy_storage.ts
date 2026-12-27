import { storage } from "@/src/utility/storage";
import { FAVOURITE_ENEMIES_STORAGE_KEY } from "../constants";

export const enemyStorage = {
  /** Player IDs. */
  async getFavourites(): Promise<string[]> {
    return (await storage.get<string[]>(FAVOURITE_ENEMIES_STORAGE_KEY)) ?? [];
  },

  /** Returns the new list. Reads first, as another tab may have changed it. */
  async toggleFavourite(id: string): Promise<string[]> {
    const current = await this.getFavourites();
    const updated = current.includes(id)
      ? current.filter((saved) => saved !== id)
      : [...current, id];
    await storage.set(FAVOURITE_ENEMIES_STORAGE_KEY, updated);
    return updated;
  },
};
