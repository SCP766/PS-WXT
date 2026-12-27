import { PSFeatureToggle } from "@/src/components/feature-toggle";
import { ENEMY_SORTING_STORAGE_KEY } from "../constants";

export const EnemySortingToggle = () => (
  <PSFeatureToggle
    label="Enemy Sorting"
    storageKey={ENEMY_SORTING_STORAGE_KEY}
  />
);
