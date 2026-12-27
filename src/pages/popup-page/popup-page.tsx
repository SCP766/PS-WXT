import { RETIRED_NOTE_ID } from "@/src/components/feature-toggle";
import { BossQuickTravelToggle } from "@/src/features/boss-quick-travel/pages/boss-quick-travel-toggle";
import { BossfightQuickInviteToggle } from "@/src/features/bossfight-quick-invite/pages/boss-fight-quick-invite-toggle";
import { EnemySortingToggle } from "@/src/features/enemy-sorting/pages/enemy-sorting-toggle";
import { PmcCalcToggle } from "@/src/features/pmc-calc/pages/pmc-calc-toggle";
import { ShadyHintsToggle } from "@/src/features/shady-hints/pages/shady-hints-toggle";

export const PopupPage = () => {
  return (
    <div>
      <ShadyHintsToggle />
      <PmcCalcToggle />
      <BossfightQuickInviteToggle />
      <BossQuickTravelToggle />
      <EnemySortingToggle />
      <p
        id={RETIRED_NOTE_ID}
        className="px-3 mt-[2px] text-[10px] italic text-[#96926f]"
      >
        Greyed-out features are now built into the game.
      </p>
    </div>
  );
};
