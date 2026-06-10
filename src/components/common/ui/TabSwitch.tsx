import React, { useRef, useEffect } from "react";
import { Box } from "zmp-ui";

export interface Tab {
  key: string;
  label: string;
}

interface TabSwitchProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (key: string) => void;
}

const TabSwitch: React.FC<TabSwitchProps> = ({ tabs, activeTab, onChange }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto scroll to active tab
  useEffect(() => {
    if (containerRef.current) {
      const activeEl = containerRef.current.querySelector(
        '[data-active="true"]',
      ) as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "center",
        });
      }
    }
  }, [activeTab]);

  return (
    <Box className="w-full overflow-hidden">
      <div
        ref={containerRef}
        className="flex gap-3 overflow-x-auto no-scrollbar pb-2 px-1 snap-x"
        style={{ scrollBehavior: "smooth" }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <div
              key={tab.key}
              data-active={isActive}
              onClick={() => onChange(tab.key)}
              className={`
                shrink-0 px-4 py-2 rounded-xl text-[14px] font-medium transition-all duration-300 cursor-pointer border snap-center
                ${
                  isActive
                    ? "bg-[#C8D9E6] text-[#202244] border-[#C8D9E6] shadow-md shadow-blue-100 translate-y-[-1px]"
                    : "bg-white text-gray-500 border-gray-200 hover:border-[#C8D9E6] hover:text-[#202244]"
                }
              `}
            >
              {tab.label}
            </div>
          );
        })}
      </div>
    </Box>
  );
};

export default TabSwitch;
