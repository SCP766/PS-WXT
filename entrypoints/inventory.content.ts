import { storage } from "@/src/utility/storage";
import { initPmcCalc } from "@/src/features/pmc-calc/content-scripts/pmc-calc";

export default defineContentScript({
  matches: [
    "*://prisonstruggle.com/inventory.php",
    "*://jailstruggle.com/inventory.php",
  ],
  async main() {
    async function setup(): Promise<void> {
        const enabled = await storage.get<boolean>("pmcCalcEnabled");
  if (!enabled) return;
  initPmcCalc();
}
    setup();
  },
});