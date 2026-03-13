import { openChat, followOA } from "zmp-sdk";
import { useSnackbar } from "zmp-ui";
import { openShareSheet } from "zmp-sdk";
import { getAppInfo } from "zmp-sdk/apis";
import { t } from "@/i18n";

export const useZaloOA = () => {
  const { openSnackbar } = useSnackbar();

  const OA_ID = import.meta.env.VITE_ZALO_OA_ID;
  const APP_ID = import.meta.env.APP_ID;

  // chat with zalo oa
  const handleChatOA = async (message?: string) => {
    if (!OA_ID) {
      openSnackbar({ text: t("support.oa_id_not_configured"), type: "error" });
      return;
    }
    try {
      await openChat({
        type: "oa",
        id: OA_ID,
        message: message || t("support.default_chat_message"),
      });
    } catch (error) {
      console.error("Failed to open chat:", error);
      openSnackbar({ text: t("support.error_open_chat"), type: "error" });
    }
  };

  // follow zalo oa
  const handleFollowOA = async (onSuccess?: () => void) => {
    if (!OA_ID) {
      openSnackbar({ text: t("support.oa_id_not_configured"), type: "error" });
      return;
    }
    try {
      await followOA({ id: OA_ID });
      openSnackbar({ text: t("support.follow_success"), type: "success" });
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Failed to follow OA:", error);
    }
  };

  // share app
  const handleShare = async () => {
    const { appUrl } = await getAppInfo({});
    try {
      await openShareSheet({
        type: "zmp_deep_link",
        data: {
          title: "My Zalo Mini App - HomePage",
          description: "Home page",
          thumbnail: "https://automationland.vn/pictures/logo.png",
          path: `${appUrl}`,
        },
      });
    } catch (error) {
      console.error("Lỗi chia sẻ:", error);
      openSnackbar({
        icon: true,
        text: t("invite_friend.share_error"),
        type: "error",
        duration: 3000,
      });
    }
  };
  return { handleChatOA, handleFollowOA, handleShare, OA_ID, APP_ID };
};
