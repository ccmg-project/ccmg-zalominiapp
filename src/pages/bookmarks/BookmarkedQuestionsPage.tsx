import React, { useState } from "react";
import { Page, Box, Text } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { designSystem } from "@/constants/designSystem";
import PageHeader from "@/components/common/ui/PageHeader";
import CustomModal from "@/components/common/modals/Modal";
import { useBookmarks } from "@/hooks/useBookmarks";
import { Loading } from "@/components/common";

import CustomButton from "@/components/common/ui/CustomButton";
import { t } from "@/i18n";
import {
  RiBookmarkLine,
  RiPlayCircleLine,
  RiDeleteBin6Line,
} from "@remixicon/react";

/**
 * Trang danh sách câu hỏi đã được lưu (Bookmark) bởi người dùng qua API
 */
const BookmarkedQuestionsPage: React.FC = () => {
  const navigate = useNavigate();

  // Gọi Hook useBookmarks quản lý bất đồng bộ, loại bỏ hoàn toàn localStorage cũ
  const { questions, total, isLoading, clearAll } = useBookmarks();

  const [showClearModal, setShowClearModal] = useState(false);

  const handleClearClick = () => {
    if (questions.length === 0) return;
    setShowClearModal(true);
  };

  const executeClear = async () => {
    try {
      setShowClearModal(false);
      await clearAll();
    } catch (err) {
      console.error("❌ Lỗi khi thực hiện xóa sạch bookmark:", err);
    }
  };

  const handleStartPractice = () => {
    navigate("/bookmarks/practice");
  };

  // Trạng thái tải dữ liệu đồng nhất tương tự WrongQuestionsPage
  if (isLoading) {
    return (
      <Page
        className="relative flex items-center justify-center h-screen"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <Loading />
      </Page>
    );
  }

  return (
    <Page
      className="relative flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      {/* Fixed Header Container */}
      <PageHeader
        title={
          <Box className="font-bold text-base leading-tight">
            {t("bookmarks.title")}
          </Box>
        }
        showBackIcon
        onBackClick={() => navigate(-1)}
        backgroundColor={designSystem.colors.background.primary}
        style={{ borderBottom: "none" }}
      />

      {questions.length === 0 ? (
        <Box className="flex-1 flex flex-col items-center justify-center p-6 pb-32 text-center">
          <Box
            className="w-24 h-24 rounded-full flex items-center justify-center mb-6"
            style={{ backgroundColor: designSystem.colors.brand.blueLight }}
          >
            <RiBookmarkLine size={48} color={designSystem.colors.brand.blue} />
          </Box>
          <Text
            className="text-lg font-bold mb-2"
            style={{ color: designSystem.colors.text.primary }}
          >
            {t("bookmarks.emptyState.title")}
          </Text>
          <Text
            className="text-sm px-4 mb-8"
            style={{ color: designSystem.colors.text.secondary }}
          >
            {t("bookmarks.emptyState.desc")}
          </Text>
          <CustomButton
            label={t("bookmarks.emptyState.button")}
            onClick={() => navigate("/exam")}
            className="!h-14 !rounded-2xl !font-bold text-base shadow-md active:scale-[0.98] transition-all mt-4"
            style={{
              backgroundColor: designSystem.colors.brand.primary,
              color: "white",
            }}
          />
        </Box>
      ) : (
        <Box className="flex-1 overflow-y-auto px-4 pt-4 pb-32 no-scrollbar">
          <Box
            className="rounded-2xl p-5 mb-4 shadow-sm"
            style={{
              background: `linear-gradient(135deg, ${designSystem.colors.brand.primary}, ${designSystem.colors.brand.blue})`,
            }}
          >
            <Text className="text-white opacity-90 text-sm font-medium mb-1">
              {t("bookmarks.stats.total")}
            </Text>
            <Box className="flex items-baseline gap-2">
              <Text className="text-white text-4xl font-black">
                {questions.length}
              </Text>
              <Text className="text-white opacity-80 text-sm">
                {t("bookmarks.stats.questions")}
              </Text>
            </Box>
          </Box>

          <Box className="flex items-center justify-between mb-4 mt-6">
            <Text
              className="font-bold text-base"
              style={{ color: designSystem.colors.text.primary }}
            >
              {t("bookmarks.suggestions")}
            </Text>
            <div
              onClick={handleClearClick}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg active:scale-95 transition-all cursor-pointer"
            >
              <RiDeleteBin6Line
                size={14}
                color={designSystem.colors.text.error}
              />
              <Text
                className="text-xs font-semibold"
                style={{ color: designSystem.colors.text.error }}
              >
                {t("bookmarks.clearAll")}
              </Text>
            </div>
          </Box>

          <Box
            className="rounded-2xl overflow-hidden shadow-sm mb-8"
            style={{
              backgroundColor: designSystem.colors.background.primary,
            }}
          >
            <Box className="p-4 flex items-start gap-4">
              <Box
                className="w-12 h-12 flex items-center justify-center rounded-xl flex-shrink-0"
                style={{ backgroundColor: designSystem.colors.brand.blueLight }}
              >
                <RiPlayCircleLine
                  size={24}
                  color={designSystem.colors.brand.blue}
                />
              </Box>
              <Box className="flex-1">
                <Text
                  className="font-bold text-sm mb-1"
                  style={{ color: designSystem.colors.text.primary }}
                >
                  {t("bookmarks.practiceNow")}
                </Text>
                <Text
                  className="text-xs leading-relaxed"
                  style={{ color: designSystem.colors.text.secondary }}
                >
                  {t("bookmarks.practiceDesc")}
                </Text>
              </Box>
            </Box>
          </Box>

          <CustomButton
            label={t("bookmarks.startPractice")}
            onClick={handleStartPractice}
            className="!h-14 !rounded-2xl !font-bold text-base shadow-md active:scale-[0.98] transition-all"
            style={{
              backgroundColor: designSystem.colors.brand.primary,
              color: "white",
            }}
          />
        </Box>
      )}

      {/* Clear Confirmation Modal */}
      <CustomModal
        visible={showClearModal}
        title={t("bookmarks.clearAll")}
        message={t("bookmarks.confirmClear")}
        onClose={() => setShowClearModal(false)}
        actions={[
          {
            text: t("common.cancel") || "Hủy",
            onClick: () => setShowClearModal(false),
          },
          {
            text: t("common.confirm") || "Xác nhận",
            highLight: true,
            danger: true,
            onClick: executeClear,
          },
        ]}
      />
    </Page>
  );
};

export default BookmarkedQuestionsPage;
