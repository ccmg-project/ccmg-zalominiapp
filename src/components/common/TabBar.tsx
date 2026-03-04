import { Box } from "zmp-ui";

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
      className="flex bg-white border-b border-gray-200"
      style={sticky ? { position: "sticky", top: 0, zIndex: 10 } : undefined}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            className="flex-1 py-3 text-sm font-semibold transition-colors relative"
            style={{
              color: isActive ? "#7A9AB5" : "#9CA3AF",
              background: "transparent",
              border: "none",
              cursor: "pointer",
            }}
          >
            {tab.label}
            {isActive && (
              <span
                className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full"
                style={{ backgroundColor: "#7A9AB5" }}
              />
            )}
          </button>
        );
      })}
    </Box>
  );
}

export default TabBar;
