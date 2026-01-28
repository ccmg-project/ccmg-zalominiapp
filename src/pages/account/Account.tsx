import { Page, Box, Text, Avatar, Icon } from "zmp-ui";
import {
  IoSettingsSharp,
  IoLanguageSharp,
  IoDocumentTextSharp,
  IoHeadsetSharp,
  IoPeopleSharp,
} from "react-icons/io5";
import { IconType } from "react-icons";

import avatarPlaceholder from "@/assets/images/avatar-placeholder.jpg";
import { designSystem } from "@/constants/designSystem";

interface MenuItem {
  label: string;
  icon: IconType;
  path?: string;
}

const menuItems: MenuItem[] = [
  { label: "Ngôn ngữ", icon: IoLanguageSharp, path: "/account/languages" },
  {
    label: "Điều khoản sử dụng",
    icon: IoDocumentTextSharp,
    path: "/account/term-of-use",
  },
  {
    label: "Chăm sóc khách hàng",
    icon: IoHeadsetSharp,
    path: "/account/support",
  },
  { label: "Mời bạn bè", icon: IoPeopleSharp, path: "/account/invite" },
];

import { useNavigate } from "zmp-ui";

import { useZaloUser } from "@/hooks/useZaloUser";

const Account = () => {
  const navigate = useNavigate();
  const { zaloUser, loading, error } = useZaloUser();

  if (loading) {
    return (
      <Page className="flex items-center justify-center bg-[#EEF5FA]">
        <Text>Đang tải thông tin...</Text>
      </Page>
    );
  }

  // Xử lý khi có lỗi (ví dụ user từ chối quyền truy cập thông tin)
  if (error) {
    console.error("Lỗi lấy thông tin:", error);
  }
  const displayUser = {
    name: zaloUser?.name || "Người dùng Zalo",
    avatar: zaloUser?.avatar || "",
    id: zaloUser?.id || "Unknown",
  };

  return (
    <Page className="relative flex flex-col h-screen">
      <Box className="flex-1 overflow-y-auto pb-32 no-scrollbar bg-[#EEF5FA]">
        {/* Header Title */}
        <Box className="py-6 text-center">
          <Text.Title size="xLarge" className="font-bold">
            Tài khoản
          </Text.Title>
        </Box>

        {/* User Profile */}
        <Box className="flex flex-col items-center mb-8">
          <Box className="mb-4">
            <Avatar
              size={125}
              src={displayUser.avatar ? displayUser.avatar : avatarPlaceholder}
              online={false}
            ></Avatar>
          </Box>
          <Text.Title size="xLarge" className="font-bold text-gray-800">
            {displayUser.name}
          </Text.Title>

          <Box
            className="mt-2 flex items-center px-3 py-1 border active:opacity-70 transition-all"
            style={{
              backgroundColor: designSystem.colors.gray[50],
              borderColor: designSystem.colors.gray[200],
              borderRadius: designSystem.borderRadius.full,
            }}
            onClick={() => {
              console.log(`Copied ID: ${displayUser.id}`);
            }}
          >
            <Text
              style={{
                fontSize: designSystem.typography.caption.fontSize,
                color: designSystem.colors.gray[600],
                fontWeight: 500,
              }}
              className="mr-2"
            >
              ID: {displayUser.id}
            </Text>

            <Icon
              icon="zi-copy"
              style={{
                color: designSystem.colors.bottomNav.unselectedIcon,
                cursor: "pointer",
              }}
              size={14}
            />
          </Box>
        </Box>

        {/* Menu List */}
        <Box className="px-[19px] space-y-3">
          {menuItems.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <Box
                key={index}
                className="bg-white rounded-full py-2 pr-4 pl-2 flex items-center justify-between shadow-sm active:bg-gray-50 transition-colors"
                onClick={() => {
                  if (item.path) {
                    navigate(item.path);
                  }
                }}
              >
                <Box className="w-12 h-12 rounded-full bg-[#C8D9E6] flex items-center justify-center mr-3">
                  <IconComponent className="text-[#000]" size={22} />
                </Box>
                <Text.Title className="text-gray-800 font-medium flex-1">
                  {item.label}
                </Text.Title>
                <Icon
                  icon="zi-chevron-right"
                  className="text-gray-400"
                  size={20}
                />
              </Box>
            );
          })}
        </Box>
      </Box>
    </Page>
  );
};

export default Account;
