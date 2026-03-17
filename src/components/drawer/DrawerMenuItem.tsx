import React from 'react';
import { Box, Text, Icon } from 'zmp-ui';
import { designSystem } from '@/constants/designSystem';
import { MenuItem } from '@/types/MenuItem';

interface DrawerMenuItemProps {
    item: MenuItem;
    onClick: (path: string) => void;
}

const DrawerMenuItem: React.FC<DrawerMenuItemProps> = ({ item, onClick }) => {
    return (
        <Box
            className="mb-3 rounded-2xl cursor-pointer active:opacity-80"
            style={{
                backgroundColor: designSystem.colors.background.primary,
                padding: '20px',
            }}
            onClick={() => onClick(item.path)}
        >
            <Box className="flex flex-col items-center">
                <Icon
                    icon={item.icon as any}
                    size={40}
                    style={{
                        color: designSystem.colors.gray[500],
                        marginBottom: '8px'
                    }}
                />
                <Text
                    className="font-medium text-center"
                    style={{
                        fontSize: designSystem.typography.bodySm.fontSize,
                        color: designSystem.colors.gray[700]
                    }}
                >
                    {item.title}
                </Text>
            </Box>
        </Box>
    );
};

export default DrawerMenuItem;
