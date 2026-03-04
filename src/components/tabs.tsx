"use client";
import * as React from "react";

interface Tab {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: Tab[];
  activeId: string;
  onChange: (id: string) => void;
}

export const PSTabs: React.FC<TabsProps> = ({ tabs, activeId, onChange }) => {
  return (
    <div className="w-full">
      {/* Tab headers */}
      <div
        role="tablist"
        className="flex border-b border-[#434234] bg-[#706e57] text-[#96926f] text-xs font-bold select-none"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeId === tab.id}
            onClick={() => onChange(tab.id)}
            className={`
              flex-1 text-center px-4 py-2 cursor-pointer transition
              border-r border-[#434234]
              hover:bg-[#787451]
              ${
                activeId === tab.id
                  ? "bg-[#434234] text-white"
                  : "bg-[#706e57] text-[#96926f]"
              }
            `}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};
