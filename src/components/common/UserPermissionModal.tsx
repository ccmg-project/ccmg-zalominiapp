import React from "react";
import { Sheet, Box, Text } from "zmp-ui";
import {
    IoPersonCircleOutline,
    IoStatsChartOutline,
    IoFingerPrintOutline,
} from "react-icons/io5";
import CustomButton from "../drawer/CustomButton";

interface UserPermissionModalProps {
    visible: boolean;
    onClose: () => void;
    onConfirm: () => void;
    loading?: boolean;
}

const UserPermissionModal: React.FC<UserPermissionModalProps> = ({
    visible,
    onClose,
    onConfirm,
    loading = false,
}) => {
    const requirements = [
        {
            id: "personalization",
            icon: IoPersonCircleOutline,
            title: "Cá nhân hóa trải nghiệm",
            description: "Hiển thị tên và ảnh đại diện của bạn trong ứng dụng.",
            color: "#2196F3",
        },
        {
            id: "history",
            icon: IoStatsChartOutline,
            title: "Lưu kết quả học tập",
            description: "Gắn kết quả thi và tiến trình học tập vào tài khoản của bạn.",
            color: "#4CAF50",
        },
        {
            id: "security",
            icon: IoFingerPrintOutline,
            title: "Định danh tài khoản",
            description: "Đảm bảo dữ liệu của bạn được bảo mật và chính chủ.",
            color: "#FF9800",
        },
    ];

    return (
        <Sheet
            visible={visible}
            onClose={onClose}
            mask
            handler
            swipeToClose
            height="auto"
        >
            <Box className="p-4 flex flex-col items-center pb-10">
                <Box className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                    <IoPersonCircleOutline size={32} className="text-[#2196F3]" />
                </Box>

                <Box className="text-center mb-6">
                    <Text.Title size="large" className="font-bold mb-2">
                        Cấp quyền thông tin cá nhân
                    </Text.Title>
                    <Text size="normal" className="text-gray-500">
                        Ứng dụng cần sử dụng thông tin cơ bản của bạn để cung cấp dịch vụ tốt hơn.
                    </Text>
                </Box>

                <Box className="w-full space-y-5 mb-8">
                    {requirements.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Box key={item.id} className="flex items-start gap-4">
                                <Box
                                    className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                                    style={{ backgroundColor: `${item.color}15` }}
                                >
                                    <Icon size={20} style={{ color: item.color }} />
                                </Box>
                                <Box>
                                    <Text className="font-bold text-[#202244] text-[15px]">
                                        {item.title}
                                    </Text>
                                    <Text className="text-gray-500 text-[13px]">
                                        {item.description}
                                    </Text>
                                </Box>
                            </Box>
                        );
                    })}
                </Box>

                <CustomButton
                    label="Tiếp tục"
                    onClick={onConfirm}
                    loading={loading}
                />

                <Box
                    className="mt-4 text-gray-400 text-sm font-medium cursor-pointer py-2"
                    onClick={onClose}
                >
                    Để sau
                </Box>
            </Box>
        </Sheet>
    );
};

export default UserPermissionModal;
