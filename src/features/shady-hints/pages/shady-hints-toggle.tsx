import { PSFeatureToggle } from "@/src/components/feature-toggle";
import { SHADY_HINTS_ENABLED_KEY } from "../constants";

export const ShadyHintsToggle = () => (
  <PSFeatureToggle
    label="Shady Hints"
    storageKey={SHADY_HINTS_ENABLED_KEY}
    settingsRoute="/shady-hints"
  />
);
