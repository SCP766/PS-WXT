import { useState } from "react";
import { PSHeaderBar } from "@/src/components/header-bar";
import { PSTabs } from "@/src/components/tabs";

type Tab = "features" | "faq" | "changelog" | "credits";

const features = [
  {
    emoji: "🔍",
    name: "Shady Hints",
    page: "buydrugs.php",
    description:
      "Automatically displays the answer to drug clues on the buy drugs page. Manage your clue database from the settings page — add, edit, delete, import and export clues.",
    steps: [
      "Enable Shady Hints from the popup.",
      "Navigate to buydrugs.php — answers will appear automatically beneath each clue.",
      "Optionally add, edit or import clues in the Shady Hints settings page. The built-in list is already loaded.",
    ],
  },
  {
    emoji: "🧮",
    name: "PMC Calc",
    page: "inventory.php",
    description:
      "Adds a sell quantity selector and point calculator to your PMC inventory table. Configure your Point per Awake rate from the settings page.",
    steps: [
      "Enable PMC Calc from the popup.",
      "Optionally set your Point per Awake value in the PMC Calc settings page.",
      "Navigate to inventory.php — select how many of each item to sell and the totals will calculate automatically.",
    ],
  },
  {
    emoji: "📋",
    name: "Enemy Sorting",
    page: "peeps.php?action=enemies",
    description:
      "Makes the enemy list table sortable by any column. Mark players with the crosshair to keep them on top, and use the toggle button to hide non-attackable players.",
    steps: [
      "Enable Enemy Sorting from the popup.",
      "Navigate to your enemies page.",
      "Click the crosshair next to a player to keep them at the top of the list.",
      "Click any column header to sort. Use the Hide Non-Attackable button to filter the list.",
    ],
  },
  {
    emoji: "⚔️",
    name: "Bossfight Invite Manager",
    page: "boss.php",
    description:
      "Retired: the game now has Guest Lists for saving players and inviting them, so the extension no longer changes the boss page. The switch stays in the popup, but is locked off.",
    steps: [
      "Open the Bossfight Invite Manager settings page to see the players you saved and their IDs.",
      "In the game, go to Boss Fights, open Guest Lists, and add those IDs to a list.",
    ],
  },
  {
    emoji: "🚌",
    name: "Boss Quick Travel",
    page: "boss.php",
    description:
      "Retired: the game now has quick travel built in, so the extension no longer changes the bus link. The switch stays in the popup, but is locked off.",
    steps: [
      "Nothing to turn on. Use the game's own quick travel on boss.php.",
    ],
  },
];

const faqs = [
  {
    q: "Why isn't a feature working after I enable it?",
    a: "Features turn on and off right away on pages that are already open. If nothing happens, refresh the page once: pages opened before the extension was installed or updated need it.",
  },
  {
    q: "My clues aren't showing on buydrugs.php.",
    a: "Only clues in your list get an answer. Check the Shady Hints settings page: if the clue is missing, add it, and if the list is empty, import a clue file.",
  },
  {
    q: "Does this work on jailstruggle.com too?",
    a: "Yes — all features are matched against both prisonstruggle.com and jailstruggle.com.",
  },
];

const changelog = [
  {
    version: "1.3.2",
    date: "2026-12-27",
    changes: ["The crosshair in the enemy list works in Firefox."],
  },
  {
    version: "1.3.1",
    date: "2026-12-27",
    changes: [
      "The crosshair in the enemy list is easier to hit.",
      "With PMC Calc on, every item's links stay under Actions.",
    ],
  },
  {
    version: "1.3.0",
    date: "2026-12-27",
    changes: [
      "Boss Quick Travel and Bossfight Invite Manager are retired, because the game now has both built in. Their switches stay in the popup, locked off.",
      "The players you saved are kept, and their settings page now shows their IDs so you can add them to a Guest List.",
    ],
  },
  {
    version: "1.2.1",
    date: "2026-12-27",
    changes: [
      "Popup switches always show the right state, even when clicked right after the popup opens.",
    ],
  },
  {
    version: "1.2.0",
    date: "2026-12-27",
    changes: [
      "Mark players in the enemy list with the crosshair to keep them on top, whichever column you sort by.",
    ],
  },
  {
    version: "1.1.0",
    date: "2026-12-27",
    changes: [
      "Shady Hints works right after installing: the built-in clues are already loaded.",
    ],
  },
  {
    version: "1.0.3",
    date: "2026-12-27",
    changes: [
      "Every feature now turns on and off without a refresh, and leaves the page as it was.",
      "PMC Calc uses the Point per Awake rate from the settings page.",
      "Boss Quick Travel works on jailstruggle.com, and with bosses that have \"in\" in their name.",
      "Favourites are listed first on boss.php, and Save & Invite always saves the player.",
      "Importing clues updates the ones you have instead of duplicating them.",
      "Saved names and imported clues can no longer run code on the game page.",
      "The extension also runs on www.jailstruggle.com, and no longer asks for access to your tabs.",
    ],
  },
  {
    version: "1.0.2",
    date: "2026-03-15",
    changes: [
      "Bossfight Invite Manager stops waiting after 5 seconds.",
      "New icon.",
    ],
  },
  {
    version: "1.0.0",
    date: "2025-10-20",
    changes: [
      "Initial release.",
      "Shady Hints with clue database management.",
      "PMC Calculator with point per awake rate.",
      "Enemy Sorting with hide non-attackable toggle.",
      "Bossfight Invite Manager.",
      "Boss Quick Travel.",
    ],
  },
];

const credits = [
  { name: "nickka[45]", role: "Author & Developer" },
  { name: "kobiadler", role: "Clue Contributor" },
  { name: "SmoothFacts", role: "Clue Contributor" },
];

export const DocsPage = () => {
  const [activeTab, setActiveTab] = useState<Tab>("features");

  const tabs = [
    { id: "features", label: "📖 Features" },
    { id: "faq", label: "❓ FAQ" },
    { id: "changelog", label: "📋 Changelog" },
    { id: "credits", label: "📜 Credits" },
  ];

  return (
    <div className="p-[0_12px_0_12px] h-full flex flex-col">
      <PSHeaderBar className="mb-[8px]">Documentation</PSHeaderBar>
      <div className="flex flex-col pl-[8px] mb-[8px]">
        <span className="font-bold">Prisonsnuggle — Feature Documentation</span>
        <span className="italic">
          Learn how to use each feature and find answers to common questions.
        </span>
      </div>

      <PSTabs
        tabs={tabs}
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as Tab)}
      />

      <div className="flex-1 overflow-y-auto min-h-0 mt-[8px]">
        {activeTab === "features" && (
          <div className="flex flex-col gap-[8px]">
            {features.map((feature) => (
              <div
                key={feature.name}
                className="bg-[#62624c] rounded-[5px] p-[12px_16px]"
              >
                <div className="flex items-center gap-[8px] mb-[4px]">
                  <span className="text-lg">{feature.emoji}</span>
                  <span className="font-prison font-bold text-[#96926f] text-[13px]">
                    {feature.name}
                  </span>
                  <span className="text-[10px] text-[#96926f] italic opacity-70">
                    {feature.page}
                  </span>
                </div>
                <p className="text-[12px] text-[#141207] mb-[8px]">
                  {feature.description}
                </p>
                <ol className="list-decimal list-inside flex flex-col gap-[2px]">
                  {feature.steps.map((step, i) => (
                    <li key={i} className="text-[12px] text-[#141207]">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        )}

        {activeTab === "faq" && (
          <div className="flex flex-col gap-[8px]">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-[#62624c] rounded-[5px] p-[12px_16px]">
                <p className="font-bold text-[12px] text-[#96926f] mb-[4px]">
                  Q: {faq.q}
                </p>
                <p className="text-[12px] text-[#141207]">A: {faq.a}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "changelog" && (
          <div className="flex flex-col gap-[8px]">
            {changelog.map((entry) => (
              <div
                key={entry.version}
                className="bg-[#62624c] rounded-[5px] p-[12px_16px]"
              >
                <div className="flex items-center gap-[8px] mb-[4px]">
                  <span className="font-prison font-bold text-[#96926f] text-[13px]">
                    v{entry.version}
                  </span>
                  <span className="text-[10px] text-[#96926f] italic opacity-70">
                    {entry.date}
                  </span>
                </div>
                <ul className="list-disc list-inside flex flex-col gap-[2px]">
                  {entry.changes.map((change, i) => (
                    <li key={i} className="text-[12px] text-[#141207]">
                      {change}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {activeTab === "credits" && (
          <div className="flex flex-col gap-[8px]">
            {credits.map((credit) => (
              <div
                key={credit.name}
                className="bg-[#62624c] rounded-[5px] p-[12px_16px] flex flex-row items-center justify-between"
              >
                <span className="font-prison font-bold text-[#96926f] text-[13px]">
                  {credit.name}
                </span>
                <span className="text-[12px] text-[#141207] italic">
                  {credit.role}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
