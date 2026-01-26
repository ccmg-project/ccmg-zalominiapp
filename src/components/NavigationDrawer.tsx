import React from 'react';
import { Sheet, Box } from 'zmp-ui';
import { useNavigate } from 'react-router-dom';
import { NAVIGATION_MENU_ITEMS } from '@/constants/navigationMenuItems';
import { MenuItem } from '@/types/MenuItem';
import { serviceContainer } from '@/services/ServiceContainer';
import DrawerHeader from './drawer/DrawerHeader';
import DrawerMenuItem from './drawer/DrawerMenuItem';
import LogoutButton from './drawer/LogoutButton';

interface NavigationDrawerProps {
    visible: boolean;
    onClose: () => void;
    userName?: string;
    menuItems?: MenuItem[];
}

const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
    visible,
    onClose,
    userName = 'Bạn',
    menuItems = NAVIGATION_MENU_ITEMS
}) => {
    const navigate = useNavigate();

    const handleMenuClick = (path: string) => {
        navigate(path);
        onClose();
    };

    const handleLogout = async () => {
        try {
            await serviceContainer.authService.logout();
            onClose();
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    return (
        <Sheet
            visible={visible}
            onClose={onClose}
            mask
            maskClosable
            swipeToClose
            height="100vh"
            style={{
                backgroundColor: '#F8FAFC',
            }}
        >
            {/* Header */}
            <DrawerHeader userName={userName} onClose={onClose} />

            {/* Menu Items */}
            <Box className="px-4 mt-4 flex-1">
                {menuItems.map((item, index) => (
                    <DrawerMenuItem
                        key={index}
                        item={item}
                        onClick={handleMenuClick}
                    />
                ))}
            </Box>

            {/* Logout Button and Version */}
            <LogoutButton onLogout={handleLogout} />
        </Sheet>
    );
};

export default NavigationDrawer;
