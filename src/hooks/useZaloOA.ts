import { openChat, followOA } from "zmp-sdk";
import { useSnackbar } from "zmp-ui";
import { useSetAtom } from "jotai";
import { openShareSheet, openPostFeed } from "zmp-sdk";
import { t } from "@/i18n";
import { userAtom } from "@/state/userState";
import { openPhone } from "zmp-sdk/apis";

export const useZaloOA = () => {
  const { openSnackbar } = useSnackbar();
  const setZaloUser = useSetAtom(userAtom);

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
      // Cập nhật followedOA ngay vào atom để toàn app reactive
      setZaloUser((prev) => (prev ? { ...prev, followedOA: true } : prev));
      openSnackbar({ text: t("support.follow_success"), type: "success" });
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Failed to follow OA:", error);
    }
  };

  // share app
  const handleShare = async () => {
    try {
      await openShareSheet({
        type: "zmp_deep_link",
        data: {
          title: "Ôn Thi CCHN Bất Động Sản",
          description: "Luyện thi chứng chỉ hành nghề môi giới bất động sản",
          thumbnail: "https://automationland.vn/pictures/logo.png",
          path: "/",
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

  // share to feed
  const handleShareToFeed = async (
    examName: string,
    score: string,
    thumb?: string,
  ) => {
    try {
      // Use image type exclusively as requested for maximum visibility on wall
      await openPostFeed({
        type: "image",
        data: {
          imageUrl:
            thumb ||
            "https://res.cloudinary.com/djmeybzjk/image/upload/v1773824192/hero-background_ctgxi7.jpg",
        },
      });
    } catch (error) {
      console.error("Share move feed error:", error);
    }
  };

  // call phone
  const handleCallPhone = async (phoneNumber: string) => {
    try {
      await openPhone({ phoneNumber: phoneNumber });
    } catch (error) {
      console.error("Lỗi gọi điện thoại:", error);
      openSnackbar({
        icon: true,
        text: t("invite_friend.call_phone_error"),
        type: "error",
        duration: 3000,
      });
    }
  };
  
  return {
    handleChatOA,
    handleFollowOA,
    handleShare,
    handleShareToFeed,
    OA_ID,
    APP_ID,
  };
};
