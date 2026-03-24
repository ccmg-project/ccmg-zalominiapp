import React, { useState, useEffect } from "react";
import { Page, Box, Text, Input, Select, useSnackbar } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { IoStar, IoStarOutline } from "react-icons/io5";
import { useTranslation } from "@/i18n";
import PageHeader from "@/components/common/PageHeader";
import CustomButton from "@/components/drawer/CustomButton";
import { designSystem } from "@/constants/designSystem";
import { useZaloOA } from "@/hooks/useZaloOA";

const { Option } = Select;

const AppFeedback: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { openSnackbar } = useSnackbar();
  const { handleChatOA } = useZaloOA();

  const [category, setCategory] = useState("other");
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const categories = ["bug", "feature", "content", "uiux", "other"];

  // Handle virtual keyboard overlap when user opens the keyboard
  useEffect(() => {
    const handleResize = () => {
      setTimeout(() => {
        if (
          document.activeElement?.tagName === "TEXTAREA" ||
          document.activeElement?.tagName === "INPUT"
        ) {
          document.activeElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
      }, 300);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleSubmit = async () => {
    if (!message.trim()) return;

    setSubmitting(true);

    // Format message
    const formattedMessage = [
      `--- ${t("feedback.title").toUpperCase()} ---`,
      `${t("feedback.category")}: ${t(`feedback.categories.${category}`)}`,
      `${t("feedback.rating")}: ${rating ? "⭐".repeat(rating) : t("unknown")}`,
      `\n${t("feedback.message")}:`,
      message.trim(),
    ].join("\n");

    try {
      await handleChatOA(formattedMessage);

      // Delay navigation to let user see success state
      setTimeout(() => navigate(-1), 1500);
    } catch (error) {
      console.error("Feedback error:", error);
      openSnackbar({
        text: t("feedback.error"),
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Page
      className="flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      {/* Header */}
      <PageHeader
        title={t("feedback.title")}
        onBackClick={() => navigate(-1)}
        backgroundColor="white"
        className="shadow-sm"
      />

      <Box className="flex-1 overflow-y-auto px-4 pt-4 pb-32 no-scrollbar">
        <Text
          className="mb-6 text-center"
          style={{
            fontSize: designSystem.typography.body.fontSize,
            color: designSystem.colors.gray[500],
          }}
        >
          {t("feedback.description")}
        </Text>
        {/* Category Selection */}
        <Box className="mb-6 bg-white p-4 rounded-2xl shadow-sm">
          <Text
            size="small"
            className="font-bold mb-2 block uppercase tracking-wider"
            style={{ color: designSystem.colors.gray[400] }}
          >
            {t("feedback.category")}
          </Text>
          <Select
            placeholder={t("feedback.category")}
            value={category}
            onChange={(val) => setCategory(val as string)}
            closeOnSelect
          >
            {categories.map((cat) => (
              <Option
                key={cat}
                value={cat}
                title={t(`feedback.categories.${cat}`)}
              />
            ))}
          </Select>
        </Box>
        {/* Rating Section */}
        <Box className="mb-6 bg-white p-4 rounded-2xl shadow-sm">
          <Text
            size="small"
            className="font-bold mb-2 block uppercase tracking-wider"
            style={{ color: designSystem.colors.gray[400] }}
          >
            {t("feedback.rating")}
          </Text>
          <Box className="flex justify-center gap-2 py-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Box
                key={star}
                onClick={() => setRating(star)}
                className="cursor-pointer transition-transform active:scale-90"
              >
                {star <= rating ? (
                  <IoStar size={36} color={designSystem.colors.brand.star} />
                ) : (
                  <IoStarOutline
                    size={36}
                    color={designSystem.colors.gray[300]}
                  />
                )}
              </Box>
            ))}
          </Box>
        </Box>
        {/* Message Input */}
        <Box className="mb-8 bg-white p-4 rounded-2xl shadow-sm">
          <Text
            size="small"
            className="font-bold mb-2 block uppercase tracking-wider"
            style={{ color: designSystem.colors.gray[400] }}
          >
            {t("feedback.message")}
          </Text>
          <Input.TextArea
            placeholder={t("feedback.placeholder")}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onFocus={(e) => {
              // Scroll the textarea into view so the virtual keyboard doesn't hide it
              setTimeout(() => {
                e.target.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                });
              }, 300);
            }}
            onClick={(e) => {
              // Scroll even if already focused and the user taps the input again
              setTimeout(() => {
                (e.target as HTMLElement).scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                });
              }, 300);
            }}
            className="!border-none !rounded-xl p-3 min-h-[150px]"
            style={{ backgroundColor: designSystem.colors.gray[50] }}
          />
        </Box>
        {/* Submit Button */}
        <CustomButton
          label={t("feedback.submit")}
          loading={submitting}
          disabled={!message.trim() || submitting}
          onClick={handleSubmit}
          style={{
            backgroundColor: designSystem.colors.bottomNav.selectedIcon,
            color: designSystem.colors.background.primary,
          }}
          className="!h-14 !rounded-2xl !font-bold text-lg shadow-lg active:scale-[0.98] transition-all"
        />
      </Box>
    </Page>
  );
};

export default AppFeedback;
