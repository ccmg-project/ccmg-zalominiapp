import React from 'react';
import { BottomNavigation, Icon } from 'zmp-ui';
import { designSystem } from '@/constants/designSystem';
import { BOTTOM_NAV_ITEMS, BOTTOM_NAV_STYLES, NavItem } from '@/constants/navConfig';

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
    items = BOTTOM_NAV_ITEMS
}) => {
    if (!visible) return null;

    const getItemStyle = (itemKey: string) => ({
        ...BOTTOM_NAV_STYLES.item,
        fontWeight: activeTab === itemKey
            ? designSystem.typography.bottomNavLabel.fontWeightSelected
            : designSystem.typography.bottomNavLabel.fontWeightUnselected,
        color: activeTab === itemKey
            ? designSystem.colors.bottomNav.selectedLabel
            : designSystem.colors.bottomNav.unselectedLabel,
    });

    return (
        <BottomNavigation
            fixed
            activeKey={activeTab}
            onChange={(key) => onChange(key)}
            style={BOTTOM_NAV_STYLES.container}
        >
            {items.map((item) => (
                <BottomNavigation.Item
                    key={item.key}
                    label={item.label}
                    icon={<Icon icon={item.icon} size={designSystem.icon.bottomNav} />}
                    activeIcon={<Icon icon={item.icon} size={designSystem.icon.bottomNav} />}
                    style={getItemStyle(item.key)}
                />
            ))}
        </BottomNavigation>
    );
};

export default BottomNav;
