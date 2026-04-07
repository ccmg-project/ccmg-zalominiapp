import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { bookmarkService, BookmarkQuestion } from "@/services/bookmarkService";
import { Loading } from "@/components/common";
import { useAuth } from "@/contexts";
import { PracticeQuizView } from "@/components/common";
import { t } from "@/i18n";
import { useBookmarks } from "@/hooks/useBookmarks";

import { Box, useSnackbar } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { RiBookmarkLine } from "@remixicon/react";

const BookmarkToggle: React.FC<{ question: BookmarkQuestion }> = ({
  question,
}) => {
  const { isBookmarked, toggleBookmark } = useBookmarks(question?.questionId);
  const { openSnackbar } = useSnackbar();

  const handleToggle = () => {
    const nextState = toggleBookmark(question);
    openSnackbar({
      text: nextState ? "Đã lưu vào ngân hàng" : "Đã bỏ lưu",
      type: "default",
      duration: 2000,
    });
  };

  return (
    <Box
      onClick={handleToggle}
      className="w-10 h-10 flex items-center justify-center rounded-full active:scale-90 transition-all cursor-pointer mr-[-8px]"
    >
      <RiBookmarkLine
        size={20}
        fill={
          isBookmarked
            ? designSystem.colors.brand.info.amber.icon
            : "none"
        }
        color={
          isBookmarked
            ? designSystem.colors.brand.info.amber.iconDark
            : designSystem.colors.text.secondary
        }
        strokeWidth={isBookmarked ? 0 : 2}
      />
    </Box>
  );
};

const BookmarkQuizPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [questions, setQuestions] = useState<BookmarkQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const data = bookmarkService.getAll(user?.id);
    if (data.length === 0) {
      alert(t("bookmarks.practice.emptyAlert"));
      navigate("/bookmarks");
      return;
    }
    setQuestions([...data].sort(() => Math.random() - 0.5));
    setIsLoading(false);
  }, [user?.id, navigate]);

  if (isLoading) return <Loading />;

  return (
    <PracticeQuizView
      questions={questions}
      title={t("bookmarks.practice.title")}
      onQuit={() => navigate("/bookmarks", { replace: true })}
      onFinish={() => navigate("/bookmarks", { replace: true })}
      quitTitle={t("bookmarks.practice.quitTitle")}
      quitDesc={t("bookmarks.practice.quitDesc")}
      completeTitle={t("bookmarks.practice.completeTitle")}
      completeAlert={t("bookmarks.practice.completeAlert")}
      continueButtonText={t("bookmarks.practice.continue")}
      finishButtonText={t("bookmarks.practice.finish")}
      renderQuestionCardRight={(q) => <BookmarkToggle question={q} />}
    />
  );
};

export default BookmarkQuizPage;
