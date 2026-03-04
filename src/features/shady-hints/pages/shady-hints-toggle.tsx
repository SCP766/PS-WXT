import { useEffect, useState } from "react";
import { PSCheckbox } from "@/src/components/checkbox";
import { storage } from "@/src/utility/storage";
export const ShadyHintsToggle = () => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    storage.get<boolean>("shadyHintsEnabled").then((v) => setEnabled(!!v));
  }, []);

  const toggle = async (value: boolean) => {
    setEnabled(value);
    await storage.set("shadyHintsEnabled", value);
    await browser.runtime.sendMessage({
      type: "SHADY_HINTS_TOGGLE",
      enabled: value,
    });
  };

  const openOptionsPage = () => {
    const url = browser.runtime.getURL("/options.html#/shady-hints");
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
            Shady Hints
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
