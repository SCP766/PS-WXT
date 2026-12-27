export const storage = {
  async get<T = unknown>(key: string): Promise<T | undefined> {
    const result = await browser.storage.local.get(key);
    return result[key] as T | undefined;
  },

  async set<T = unknown>(key: string, value: T): Promise<void> {
    await browser.storage.local.set({ [key]: value });
  },

  async remove(key: string): Promise<void> {
    await browser.storage.local.remove(key);
  },

  async clear(): Promise<void> {
    await browser.storage.local.clear();
  },
};
