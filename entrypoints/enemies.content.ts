import { gamePage } from "@/src/utility/game-pages";

export default defineContentScript({
  matches: gamePage("peeps.php"),
  async main() {
    const { setup } = await import(
      "@/src/features/enemy-sorting/content-scripts/enemy-sorting"
    );
    await setup();
  },
});
