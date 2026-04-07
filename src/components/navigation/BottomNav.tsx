import React, { useMemo, useEffect, useState } from "react";
import { BottomNavigation, useNavigate } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import {
  getBottomNavItems,
  BOTTOM_NAV_STYLES,
  NavItem,
} from "@/constants/navConfig";
import { getCurrentLanguage } from "@/i18n";

interface BottomNavProps {
  activeTab: string;
  onChange: (key: string) => void;
  visible?: boolean;
  items?: NavItem[];
}

const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChange,
  visible = true,
  items: customItems,
}) => {
  const navigate = useNavigate();
  const [currentLang, setCurrentLang] = useState(getCurrentLanguage());

  // Re-render when language changes
  useEffect(() => {
    const checkLanguage = setInterval(() => {
      const newLang = getCurrentLanguage();
      if (newLang !== currentLang) {
        setCurrentLang(newLang);
      }
    }, 100);

    return () => clearInterval(checkLanguage);
  }, [currentLang]);

  // Get fresh items with current language
  const items = useMemo(
    () => customItems || getBottomNavItems(),
    [customItems, currentLang],
  );

  if (!visible) return null;

  const getItemStyle = (itemKey: string) => ({
    ...BOTTOM_NAV_STYLES.item,
    fontWeight:
      activeTab === itemKey
        ? designSystem.typography.bottomNavLabel.fontWeightSelected
        : designSystem.typography.bottomNavLabel.fontWeightUnselected,
    color:
      activeTab === itemKey
        ? designSystem.colors.bottomNav.selectedLabel
        : designSystem.colors.bottomNav.unselectedLabel,
  });

  const handleNavChange = (key: string) => {
    const currentIndex = items.findIndex((item) => item.key === activeTab);
    const newIndex = items.findIndex((item) => item.key === key);
    const direction = newIndex > currentIndex ? "forward" : "backward";

    onChange(key);

    // Navigate to the corresponding route
    const routeMap: Record<string, string> = {
      home: "/",
      courses: "/courses",
      exam: "/exam",
      essay: "/essay",
      account: "/account",
    };

    const route = routeMap[key];
    if (route) {
      navigate(route, { direction });
    }
  };

  return (
    <BottomNavigation
      fixed
      activeKey={activeTab}
      onChange={handleNavChange}
      style={BOTTOM_NAV_STYLES.container}
    >
      {items.map((item) => {
        const IconComponent = item.icon;
        const ActiveIconComponent = item.activeIcon || item.icon;

        return (
          <BottomNavigation.Item
            key={item.key}
            className={`tour-nav-${item.key}`}
            label={item.label}
            icon={
              <IconComponent
                size={designSystem.icon.bottomNav}
                color={designSystem.colors.bottomNav.unselectedIcon}
              />
            }
            activeIcon={
              <ActiveIconComponent
                size={designSystem.icon.bottomNav}
                color={designSystem.colors.bottomNav.selectedIcon}
              />
            }
            style={getItemStyle(item.key)}
            onClick={() => handleNavChange(item.key)}
          />
        );
      })}
    </BottomNavigation>
  );
};

export default BottomNav;
