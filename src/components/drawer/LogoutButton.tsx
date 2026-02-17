import React from 'react';
import { Box, Text, Icon } from 'zmp-ui';
import { designSystem } from '@/constants/designSystem';

interface LogoutButtonProps {
    onLogout: () => void;
    version?: string;
}

const LogoutButton: React.FC<LogoutButtonProps> = ({ onLogout, version = '1.0.0' }) => {


    return (
        <Box className="px-4 pb-8">
            {/* Logout Button */}
            <Box
                className="rounded-2xl cursor-pointer active:opacity-80 mb-4"
                style={{
                    backgroundColor: '#FEE2E2',
                    padding: '16px',
                }}
                onClick={onLogout}
            >
                <Box className="flex items-center justify-center">
                    <Icon
                        icon="zi-arrow-left"
                        size={20}
                        style={{
                            color: designSystem.colors.error,
                            marginRight: '8px'
                        }}
                    />
                    <Text
                        className="font-semibold"
                        style={{
                            fontSize: '14px',
                            color: designSystem.colors.error
                        }}
                    >
                        Đăng xuất
                    </Text>
                </Box>
            </Box>

            {/* Version */}
            <Text
                className="text-center"
                style={{
                    fontSize: '12px',
                    color: designSystem.colors.gray[400]
                }}
            >
                Phiên bản {version}
            </Text>
        </Box>
    );
};

export default LogoutButton;
