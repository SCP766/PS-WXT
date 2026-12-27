import { PSFeatureToggle } from "@/src/components/feature-toggle";
import { BOSS_QUICK_TRAVEL_STORAGE_KEY } from "../constants";

export const BossQuickTravelToggle = () => (
  <PSFeatureToggle
    label="Boss Quick Travel"
    storageKey={BOSS_QUICK_TRAVEL_STORAGE_KEY}
    retired
  />
);
