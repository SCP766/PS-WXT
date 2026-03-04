import { useEffect, useState } from "react";
import { PSCheckbox } from "@/src/components/checkbox";
import { storage } from "@/src/utility/storage";
import { BOSSFIGHT_QUICK_INVITE_STORAGE_KEY } from "../constants";

export const BossfightQuickInviteToggle = () => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    storage.get<boolean>(BOSSFIGHT_QUICK_INVITE_STORAGE_KEY).then((v) => setEnabled(!!v));
  }, []);

  const toggle = async (value: boolean): Promise<void> => {
    setEnabled(value);
    await storage.set(BOSSFIGHT_QUICK_INVITE_STORAGE_KEY, value);
    await browser.runtime.sendMessage({
      type: "BOSSFIGHT_QUICK_INVITE_TOGGLE",
      enabled: value,
    });
  };

  const openOptionsPage = () => {
  const url = browser.runtime.getURL("/options.html#/bossfight-quick-invite");
  browser.tabs.create({ url });
};
  return (
    <div className="px-3 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <span className="mr-[8px] cursor-pointer" onClick={openOptionsPage}>
            ⚙️
          </span>
          <h2 className="text-sm font-prison text-[#96926f] cursor-default">
            Bossfight Invite Manager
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