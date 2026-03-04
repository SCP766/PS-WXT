import { useEffect, useState } from "react";
import { PSCheckbox } from "@/src/components/checkbox";
import { storage } from "@/src/utility/storage";
import { BOSS_QUICK_TRAVEL_STORAGE_KEY } from "../constants";

export const BossQuickTravelToggle = () => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    storage.get<boolean>(BOSS_QUICK_TRAVEL_STORAGE_KEY).then((v) => setEnabled(!!v));
  }, []);

  const toggle = async (value: boolean): Promise<void> => {
    setEnabled(value);
    await storage.set(BOSS_QUICK_TRAVEL_STORAGE_KEY, value);
    await browser.runtime.sendMessage({
      type: "BOSS_QUICK_TRAVEL_TOGGLE",
      enabled: value,
    });
  };

  return (
    <div className="px-3 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <span className="mr-[24px] cursor-pointer"></span>
          <h2 className="text-sm font-prison text-[#96926f] cursor-default">
            Boss Quick Travel
          </h2>
        </div>
        <PSCheckbox
          checked={enabled}
          onChange={(e) => toggle(e.target.checked)}
        />
      </div>
    </div>
  );
};