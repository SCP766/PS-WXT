// entrypoints/buydrugs.content.ts  ← rename to this, delete entrypoints/content.ts
import { storage } from "@/src/utility/storage";
import { shadyHintsStorage } from "@/src/features/shady-hints/utility/clue_storage";
import { ClueEntry } from "@/src/types/clue-entry";
import { initShadyHints } from "@/src/features/shady-hints/content-scripts/shady-hints";

export default defineContentScript({
  matches: [
    "*://prisonstruggle.com/buydrugs.php",
    "*://jailstruggle.com/buydrugs.php",
  ],
  async main() {
    const { setup } = await import(
        "@/src/features/shady-hints/content-scripts/shady-hints"
    );
    setup();
  },
});