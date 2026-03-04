export default defineContentScript({
  matches: [
    "*://prisonstruggle.com/peeps.php*",
    "*://jailstruggle.com/peeps.php*",
  ],
  async main() {
    const { setup } = await import(
      "@/src/features/enemy-sorting/content-scripts/enemy-sorting"
    );
    setup();
  },
});