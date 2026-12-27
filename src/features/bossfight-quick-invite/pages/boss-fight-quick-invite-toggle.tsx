import { PSFeatureToggle } from "@/src/components/feature-toggle";
import { BOSSFIGHT_QUICK_INVITE_STORAGE_KEY } from "../constants";

export const BossfightQuickInviteToggle = () => (
  <PSFeatureToggle
    label="Bossfight Invite Manager"
    storageKey={BOSSFIGHT_QUICK_INVITE_STORAGE_KEY}
    settingsRoute="/bossfight-quick-invite"
    retired
  />
);
