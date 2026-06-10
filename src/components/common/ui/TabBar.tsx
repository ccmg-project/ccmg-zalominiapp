import { Box } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";

export interface TabItem<T extends string> {
  key: T;
  label: string;
}

interface TabBarProps<T extends string> {
  tabs: TabItem<T>[];
  activeTab: T;
  onTabChange: (tab: T) => void;
  sticky?: boolean;
}

function TabBar<T extends string>({
  tabs,
  activeTab,
  onTabChange,
  sticky = true,
}: TabBarProps<T>) {
  return (
    <Box
      className="flex border-b"
      style={{
        backgroundColor: designSystem.colors.background.primary,
        borderColor: designSystem.colors.gray[200],
        ...(sticky ? { position: "sticky", top: 0, zIndex: 10 } : {}),
      }}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            className="flex-1 py-3 text-sm font-semibold transition-colors relative"
            style={{
              color: isActive
                ? designSystem.colors.brand.interactive
                : designSystem.colors.gray[400],
              background: "transparent",
              border: "none",
              cursor: "pointer",
            }}
          >
            {tab.label}
            {isActive && (
              <span
                className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full"
                style={{ backgroundColor: designSystem.colors.brand.interactive }}
              />
            )}
          </button>
        );
      })}
    </Box>
  );
}

export default TabBar;
