export default defineContentScript({
  matches: [
    "*://prisonstruggle.com/boss.php*",
    "*://jailstruggle.com/boss.php*",
  ],
  async main() {
    const [{ setup: setupQuickInvite }, { setup: setupQuickTravel }] =
      await Promise.all([
        import("@/src/features/bossfight-quick-invite/content-scripts/bossfight-quick-invite"),
        import("@/src/features/boss-quick-travel/content-scripts/boss-quick-travel"),
      ]);

    setupQuickInvite();
    setupQuickTravel();
  },
});