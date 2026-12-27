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

  async addUser(user: SavedUser): Promise<void> {
    const current = await this.getSavedUsers();
    if (current.some((u) => u.id === user.id)) return;
    await this.setSavedUsers([...current, user]);
  },

  async removeUser(id: string): Promise<void> {
    const current = await this.getSavedUsers();
    await this.setSavedUsers(current.filter((user) => user.id !== id));
  },

  async toggleFavourite(id: string): Promise<void> {
    const current = await this.getSavedUsers();
    await this.setSavedUsers(
      current.map((user) =>
        user.id === id ? { ...user, favourite: !user.favourite } : user,
      ),
    );
  },

  async reorderUser(fromIndex: number, toIndex: number): Promise<void> {
    const current = await this.getSavedUsers();
    const [moved] = current.splice(fromIndex, 1);
    if (!moved) return;
    current.splice(toIndex, 0, moved);
    await this.setSavedUsers(current);
  },
};