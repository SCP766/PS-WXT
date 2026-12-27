import { gamePage } from "@/src/utility/game-pages";

export default defineContentScript({
  matches: gamePage("boss.php"),
  async main() {
    const [{ setup: setupQuickInvite }, { setup: setupQuickTravel }] =
      await Promise.all([
        import("@/src/features/bossfight-quick-invite/content-scripts/bossfight-quick-invite"),
        import("@/src/features/boss-quick-travel/content-scripts/boss-quick-travel"),
      ]);

    await Promise.all([setupQuickInvite(), setupQuickTravel()]);
  },
});
