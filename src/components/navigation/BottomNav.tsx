import React, { useMemo } from 'react';
import { BottomNavigation, Icon, useNavigate, useLocation } from 'zmp-ui';
import { designSystem } from '@/constants/designSystem';
import { BOTTOM_NAV_ITEMS, BOTTOM_NAV_STYLES, NavItem } from '@/constants/navConfig';

interface BottomNavProps {
    visible?: boolean;
    items?: NavItem[];
}

const BottomNav: React.FC<BottomNavProps> = ({
    visible = true,
    items = BOTTOM_NAV_ITEMS
}) => {
    const navigate = useNavigate();
    const location = useLocation();

    // Determine active tab based on current path
    const activeTab = useMemo(() => {
        const currentItem = items.find(item => item.path === location.pathname);
        return currentItem?.key || 'home';
    }, [location.pathname, items]);

    if (!visible) return null;

    const handleNavChange = (key: string) => {
        const selectedItem = items.find(item => item.key === key);
        if (selectedItem) {
            navigate(selectedItem.path);
        }
    };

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
            onChange={handleNavChange}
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
