import React from "react";
import { useNavigate } from "react-router";
import { Text, Box, Icon } from 'zmp-ui';

interface HistoryHeaderProps {
    title?: string;
    showBack?: boolean;
    right?: React.ReactNode;
    onBack?: () => void;
}

const HistoryHeader: React.FC<HistoryHeaderProps> = ({
    title,
    showBack = true,
    right,
    onBack
}) => {
    const navigate = useNavigate();

    const handleBack = () => {
        if (onBack) {
            onBack();
        } else {
            navigate(-1);
        }
    };

    return (
        <header className="w-full">
            <Box
                className="sticky top-0 left-0 right-0 bg-white z-[999] flex items-end border-b border-gray-100"
                style={{
                    // Tổng chiều cao bao gồm Safe Area + khoảng cách bạn muốn kéo xuống
                    height: 'calc(env(safe-area-inset-top) + 120px)',
                    paddingBottom: '20px' // Khoảng cách từ nội dung xuống đường kẻ ngang
                }}
            >
                {/* Container chứa nội dung căn giữa tuyệt đối */}
                <div className="relative w-full flex items-center justify-center px-4">

                    {/* Cánh trái: Nút Back */}
                    {showBack && (
                        <div
                            className="absolute left-4 z-10 p-2 -ml-2 active:opacity-60 transition-opacity cursor-pointer flex items-center justify-center"
                            onClick={handleBack}
                            style={{ minWidth: '44px', minHeight: '44px' }}
                        >
                            <Icon
                                icon="zi-arrow-left"
                                className="text-gray-800"
                                style={{ fontSize: '24px' }}
                            />
                        </div>
                    )}

                    {/* Ở giữa: Tiêu đề */}
                    <Text className="font-bold text-lg text-[#111827] truncate px-14 text-center">
                        {title}
                    </Text>

                    {/* Cánh phải: Nội dung tùy chỉnh */}
                    {right && (
                        <div className="absolute right-4 z-10 flex items-center justify-center">
                            {right}
                        </div>
                    )}
                </div>
            </Box>
        </header>
    );
};

export default HistoryHeader;