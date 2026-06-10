import React, { useState } from "react";
import { Page, Box, Text } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { designSystem } from "@/constants/designSystem";
import PageHeader from "@/components/common/ui/PageHeader";
import CustomModal from "@/components/common/modals/Modal";
import CustomButton from "@/components/common/ui/CustomButton";
import { useWrongQuestions } from "@/hooks/useWrongQuestions";
import { Loading } from "@/components/common";
import { t } from "@/i18n";
import {
  RiInbox2Line,
  RiPlayCircleLine,
  RiDeleteBin6Line,
} from "@remixicon/react";

/**
 * Trang hiển thị danh sách câu hỏi hay làm sai của user.
 * Dữ liệu được lấy từ API thay vì localStorage.
 * Nút "Xóa tất cả" tạm thời pending chờ backend bổ sung endpoint.
 */
const WrongQuestionsPage: React.FC = () => {
  const navigate = useNavigate();
  const { total, isLoading, isClearAllAvailable, clearAll, refetch } =
    useWrongQuestions();
  const [showClearModal, setShowClearModal] = useState(false);

  const handleClearClick = () => setShowClearModal(true);

  const executeClear = async () => {
    await clearAll();
    setShowClearModal(false);
    refetch();
  };

  const handleStartPractice = () => navigate("/wrong-questions/practice");

  if (isLoading)
    return (
      <Page
        className="min-h-screen flex justify-center items-center"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <Loading />
      </Page>
    );

  return (
    <Page
      className="relative flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      {/* Fixed Header */}
      <PageHeader
        title={
          <Box className="font-bold text-base leading-tight">
            {t("wrongQuestions.title")}
          </Box>
        }
        showBackIcon
        onBackClick={() => navigate("/")}
        backgroundColor={designSystem.colors.background.primary}
        style={{ borderBottom: "none" }}
      />

      {total === 0 ? (
        <Box className="flex-1 flex flex-col items-center justify-center p-6 pb-32 text-center">
          <Box
            className="w-24 h-24 rounded-full flex items-center justify-center mb-6"
            style={{ backgroundColor: designSystem.colors.brand.blueLight }}
          >
            <RiInbox2Line size={48} color={designSystem.colors.brand.blue} />
          </Box>
          <Text
            className="text-lg font-bold mb-2"
            style={{ color: designSystem.colors.text.primary }}
          >
            {t("wrongQuestions.emptyState.title")}
          </Text>
          <Text
            className="text-sm px-4 mb-8"
            style={{ color: designSystem.colors.text.secondary }}
          >
            {t("wrongQuestions.emptyState.desc")}
          </Text>
          <CustomButton
            label={t("wrongQuestions.emptyState.button")}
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
          {/* Thẻ thống kê */}
          <Box
            className="rounded-2xl p-5 mb-4 shadow-sm"
            style={{
              background: `linear-gradient(135deg, ${designSystem.colors.brand.primary}, ${designSystem.colors.brand.blue})`,
            }}
          >
            <Text className="text-white opacity-90 text-sm font-medium mb-1">
              {t("wrongQuestions.stats.total")}
            </Text>
            <Box className="flex items-baseline gap-2">
              <Text className="text-white text-4xl font-black">{total}</Text>
              <Text className="text-white opacity-80 text-sm">
                {t("wrongQuestions.stats.questions")}
              </Text>
            </Box>
          </Box>

          {/* Header danh sách + nút xóa */}
          <Box className="flex items-center justify-between mb-4 mt-6">
            <Text
              className="font-bold text-base"
              style={{ color: designSystem.colors.text.primary }}
            >
              {t("wrongQuestions.suggestions")}
            </Text>

            {/* TODO: Hiện nút khi isClearAllAvailable = true */}
            {isClearAllAvailable && (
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
                  {t("wrongQuestions.clearAll")}
                </Text>
              </div>
            )}
          </Box>

          {/* Card gợi ý luyện tập */}
          <Box
            className="rounded-2xl overflow-hidden shadow-sm mb-8"
            style={{ backgroundColor: designSystem.colors.background.primary }}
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
                  {t("wrongQuestions.practiceNow")}
                </Text>
                <Text
                  className="text-xs leading-relaxed"
                  style={{ color: designSystem.colors.text.secondary }}
                >
                  {t("wrongQuestions.practiceDesc")}
                </Text>
              </Box>
            </Box>
          </Box>

          <CustomButton
            label={t("wrongQuestions.startPractice")}
            onClick={handleStartPractice}
            className="!h-14 !rounded-2xl !font-bold text-base shadow-md active:scale-[0.98] transition-all"
            style={{
              backgroundColor: designSystem.colors.brand.primary,
              color: "white",
            }}
          />
        </Box>
      )}

      {/* Modal xác nhận xóa — sẽ hoạt động khi isClearAllAvailable = true */}
      <CustomModal
        visible={showClearModal}
        title={t("wrongQuestions.clearAll")}
        message={t("wrongQuestions.confirmClear")}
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

export default WrongQuestionsPage;
