import { gamePage } from "@/src/utility/game-pages";

export default defineContentScript({
  matches: gamePage("inventory.php"),
  async main() {
    const { setup } = await import(
      "@/src/features/pmc-calc/content-scripts/pmc-calc"
    );
    await setup();
  },
});
