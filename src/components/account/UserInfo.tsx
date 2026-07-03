import React from "react";
import { Avatar, Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { copyToClipboard } from "@/utils";
import { CustomButton } from "@/components/common";
import { RiFileCopyLine, RiUserLine } from "@remixicon/react";
import { TierBadge } from "@/components/common/ui/TierBadge";
import { MyRankResponse } from "@/api/rankingApi";

interface UserinfoProps {
  user: {
    name: string;
    avatar: string;
    id: string;
  };
  isLoggedIn: boolean;
  hasProfile?: boolean; // New prop to indicate real profile permission
  hasPhone?: boolean;
  onLinkPhone?: () => void;
  onUpdateInfo?: () => void;
  myRank?: MyRankResponse | null;
}

const UserInfo: React.FC<UserinfoProps> = ({
  user,
  isLoggedIn,
  hasProfile,
  onUpdateInfo,
  myRank,
}) => {
  return (
    <Box className="flex flex-col items-center mb-8 px-4">
      <Box className="my-4 relative">
        {isLoggedIn && user.avatar ? (
          <Avatar size={125} src={user.avatar} online={false} />
        ) : (
          <Box
            className="rounded-full flex items-center justify-center border-4 border-white shadow-sm"
            style={{
              width: 125,
              height: 125,
              backgroundColor: designSystem.colors.brand.accent,
            }}
          >
            <RiUserLine
              size={56}
              style={{ color: designSystem.colors.brand.secondary }}
            />
          </Box>
        )}
      </Box>
      {isLoggedIn ? (
        <>
          <Text.Title
            size="xLarge"
            className="font-bold text-center"
            style={{ color: designSystem.colors.gray[800] }}
          >
            {user.name && hasProfile ? user.name : t("auth.guest")}
          </Text.Title>

          {/* Nhãn hiển thị Cấp bậc (Level Badge) */}
          {myRank && (
            <Box
              className="mt-2 px-3 py-1 rounded-full font-bold text-xs flex items-center gap-1.5 shadow-sm border border-slate-100"
              style={{
                backgroundColor: "#F8FAFC",
                color: "#1E293B",
              }}
            >
              <TierBadge tierName={myRank.tier} size={16} />
              <Text className="text-xs font-extrabold text-slate-700">
                {myRank.tier}
              </Text>
            </Box>
          )}

          {/* copy id — chỉ hiện nếu đã có ID (đã cấp quyền profile REAL) */}
          {user.id && hasProfile && (
            <Box
              className="mt-2 flex items-center px-3 py-1 border active:opacity-70 transition-all"
              style={{
                backgroundColor: designSystem.colors.gray[50],
                borderColor: designSystem.colors.gray[200],
                borderRadius: designSystem.borderRadius.full,
              }}
              onClick={async () => {
                if (user.id) {
                  await copyToClipboard(user.id);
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
                ID: {user.id}
              </Text>

              <RiFileCopyLine
                style={{
                  color: designSystem.colors.bottomNav.unselectedIcon,
                  cursor: "pointer",
                }}
                size={14}
              />
            </Box>
          )}

          {/* Profile update: hiện khi chưa có profile thật hoặc thiếu avatar */}
          {(!hasProfile || !user.avatar) && onUpdateInfo && (
            <div className="inline-flex mt-4">
              <CustomButton
                label={t("drawer.linkAccount")}
                onClick={onUpdateInfo}
              />
            </div>
          )}
        </>
      ) : (
        <Text
          className="font-semibold"
          style={{
            fontSize: designSystem.typography.body.fontSize,
            color: designSystem.colors.gray[400],
          }}
        >
          {t("common.loading")}
        </Text>
      )}
    </Box>
  );
};

export default UserInfo;
