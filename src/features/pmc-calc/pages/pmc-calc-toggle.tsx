import { PSFeatureToggle } from "@/src/components/feature-toggle";
import { PMC_CALC_ENABLED_KEY } from "../constants";

export const PmcCalcToggle = () => (
  <PSFeatureToggle
    label="PMC Calc"
    storageKey={PMC_CALC_ENABLED_KEY}
    settingsRoute="/pmc-calc"
  />
);
