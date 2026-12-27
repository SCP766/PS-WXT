import { gamePage } from "@/src/utility/game-pages";

export default defineContentScript({
  matches: gamePage("buydrugs.php"),
  async main() {
    const { setup } = await import(
      "@/src/features/shady-hints/content-scripts/shady-hints"
    );
    await setup();
  },
});
