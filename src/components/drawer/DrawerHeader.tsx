import React from 'react';
import { Box, Text, Icon } from 'zmp-ui';
import { designSystem } from '@/constants/designSystem';
import { useZaloUser } from '@/hooks/useZaloUser';

interface DrawerHeaderProps {
    userName?: string;
    onClose: () => void;
}

const DrawerHeader: React.FC<DrawerHeaderProps> = ({onClose }) => {

    const {zaloUser, loading} = useZaloUser();
    
    const displayUserName = loading? "..." : (zaloUser?.name || "Bạn");

    const userAvatar = zaloUser?.avatar;


    return (
        <Box className="pt-12 pb-6 px-4">
            {/* Back Button */}
            <Box
                onClick={onClose}
                className="cursor-pointer mb-6"
                style={{ width: 'fit-content' }}
            >
                <Icon
                    icon="zi-chevron-left"
                    size={24}
                    style={{ color: designSystem.colors.gray[600] }}
                />
            </Box>

            {/* User Avatar and Name */}
            <Box className="flex flex-col items-center">
                <Box
                    className="w-16 h-16 rounded-full flex items-center justify-center mb-3"
                    style={{ backgroundColor: '#DBEAFE' }}
                >
                    {userAvatar ? (
                        <img
                           src={userAvatar}
                           alt={displayUserName}
                           className="w-full h-full object-cover"
                        />
                    ): (<Icon
                        icon="zi-user"
                        size={32}
                        style={{ color: designSystem.colors.primary }}
                    />)}
                </Box>
                <Text
                    className="font-semibold"
                    style={{
                        fontSize: '15px',
                        color: designSystem.colors.primary
                    }}
                >
                    Chào, {displayUserName}
                </Text>
            </Box>
        </Box>
    );
};

export default DrawerHeader;
