import { storage } from "@/src/utility/storage";
import { BOSSFIGHT_SAVED_USERS_STORAGE_KEY } from "../constants";
import type { SavedUser } from "@/src/types/saved-user";

export const bossfightStorage = {
  async getSavedUsers(): Promise<SavedUser[]> {
    return (await storage.get<SavedUser[]>(BOSSFIGHT_SAVED_USERS_STORAGE_KEY)) ?? [];
  },

  async setSavedUsers(users: SavedUser[]): Promise<void> {
    await storage.set(BOSSFIGHT_SAVED_USERS_STORAGE_KEY, users);
  },

  async removeUser(id: string): Promise<void> {
    const current = await this.getSavedUsers();
    await this.setSavedUsers(current.filter((user) => user.id !== id));
  },
};
