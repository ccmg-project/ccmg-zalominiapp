import React from "react";
import { useNavigate } from "react-router";
import { Text, Box, Icon } from 'zmp-ui';

interface HistoryHeaderProps {
    title?: string;
    showBack?: boolean;
}

const HistoryHeader: React.FC<HistoryHeaderProps> = ({ 
    title,
    showBack = true // Đảm bảo mặc định là true
}) => {
    const navigate = useNavigate();

    const handleBackToHome = () => {
        navigate("/", { replace: true });
    };

    return (
        <header className="w-full">
            <Box 
                className="sticky top-0 left-0 right-0 bg-white z-[999] flex items-center justify-center px-4 py-3 border-b border-gray-100"
                style={{ 
                    paddingTop: 'calc(env(safe-area-inset-top) + 60px)',
                    minHeight: '64px' // Đảm bảo chiều cao tối thiểu để không bị bẹp
                }}
            >
                {/* Nút Back nằm ở đây */}
                {showBack && (
                    <Box
                        className="absolute left-4 cursor-pointer p-2 -ml-2 active:opacity-60 transition-opacity flex items-center justify-center"
                        onClick={handleBackToHome} 
                        style={{ minWidth: '40px', minHeight: '40px' }} // Tăng diện tích bấm
                    >
                        <Icon 
                            icon="zi-arrow-left" 
                            className="text-2xl text-gray-800" 
                            style={{ fontSize: '24px' }} // Ép kích thước icon rõ ràng
                        />
                    </Box>
                )}
                
                <Text className="font-bold text-lg text-center truncate px-12 text-[#111827]">
                    {title}
                </Text>
            </Box>
        </header>
    );
};

export default HistoryHeader;