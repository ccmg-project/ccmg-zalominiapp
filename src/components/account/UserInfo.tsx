import React from "react";
import { Avatar, Box, Icon, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import avatarPlaceholder from "@/assets/images/avatar-placeholder.jpg";

interface UserinfoProps {
  user: {
    name: string;
    avatar: string;
    id: string;
  };
}

const UserInfo: React.FC<UserinfoProps> = ({ user }) => {
  return (
    <Box className="flex flex-col items-center mb-8">
      <Box className="mb-4">
        <Avatar
          size={125}
          src={user.avatar ? user.avatar : avatarPlaceholder}
          online={false}
        ></Avatar>
      </Box>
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
          console.log(`Copied ID: ${user.id}`);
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
          ID: {user.id}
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
  );
};

export default UserInfo;
