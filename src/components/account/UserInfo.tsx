import React from "react";
import { Avatar, Box, Icon, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";

interface UserinfoProps {
  user: {
    name: string;
    avatar: string;
    id: string;
  };
  isLoggedIn: boolean;
  onLogin?: () => void;
}

const UserInfo: React.FC<UserinfoProps> = ({ user, isLoggedIn, onLogin }) => {
  return (
    <Box className="flex flex-col items-center mb-8 px-4">
      <Box className="mb-4">
        {isLoggedIn && user.avatar ? (
          <Avatar size={125} src={user.avatar} online={false} />
        ) : (
          <Box
            className="rounded-full flex items-center justify-center border-4 border-white shadow-sm"
            style={{
              width: 125,
              height: 125,
              backgroundColor: "#DBEAFE",
            }}
          >
            <Icon
              icon="zi-user"
              size={56}
              style={{ color: designSystem.colors.primary }}
            />
          </Box>
        )}
      </Box>

      {isLoggedIn ? (
        <>
          <Text.Title size="xLarge" className="font-bold text-gray-800">
            {user.name}
          </Text.Title>

          <Box
            className="mt-2 flex items-center px-3 py-1 border active:opacity-70 transition-all"
            style={{
              backgroundColor: designSystem.colors.gray[50],
              borderColor: designSystem.colors.gray[200],
              borderRadius: designSystem.borderRadius.full,
            }}
            onClick={() => {
              if (user.id) {
                console.log(`Copied ID: ${user.id}`);
              }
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
              ID: {user.id || "..."}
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
        </>
      ) : (
        <Box className="flex flex-col items-center gap-3">
          <Text
            className="font-semibold"
            style={{
              fontSize: "18px",
              color: designSystem.colors.gray[600],
            }}
          >
            Chưa đăng nhập
          </Text>
          <Box
            onClick={onLogin}
            className="cursor-pointer active:scale-95 transition-transform px-8 py-2.5 rounded-full shadow-md"
            style={{ backgroundColor: designSystem.colors.primary }}
          >
            <Text
              className="font-bold"
              style={{ fontSize: "15px", color: "#FFFFFF" }}
            >
              Đăng nhập bằng Zalo
            </Text>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default UserInfo;
