import React, { useEffect, useState } from "react";
import { storage } from "@/src/utility/storage";
import { PSCheckbox } from "./checkbox";

interface FeatureToggleProps {
  label: string;
  /** The flag the feature's content script follows (see runWhileEnabled). */
  storageKey: string;
  /** Options page route, for features that have settings. */
  settingsRoute?: string;
}

export const PSFeatureToggle: React.FC<FeatureToggleProps> = ({
  label,
  storageKey,
  settingsRoute,
}) => {
  // Null until loaded. The switch waits for it: a click before then would be
  // overwritten on screen by the older saved value.
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    storage.get<boolean>(storageKey).then((value) => setEnabled(!!value));
  }, [storageKey]);

  const toggle = async (value: boolean): Promise<void> => {
    setEnabled(value);
    await storage.set(storageKey, value);
  };

  const openSettings = (): void => {
    const url = `${browser.runtime.getURL("/options.html")}#${settingsRoute}`;
    void browser.tabs.create({ url });
  };

  return (
    <div className="px-3 flex items-center justify-between">
      <div className="flex items-center">
        {settingsRoute ? (
          <button
            type="button"
            className="w-[24px] text-left cursor-pointer"
            aria-label={`${label} settings`}
            onClick={openSettings}
          >
            ⚙️
          </button>
        ) : (
          <span className="w-[24px]" />
        )}
        <label
          htmlFor={storageKey}
          className="text-sm font-prison text-[#96926f] cursor-pointer"
        >
          {label}
        </label>
      </div>
      <PSCheckbox
        id={storageKey}
        checked={enabled ?? false}
        disabled={enabled === null}
        onChange={(e) => toggle(e.target.checked)}
      />
    </div>
  );
};
