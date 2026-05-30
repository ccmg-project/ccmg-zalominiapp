import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loading } from "@/components/common";
import { PracticeQuizView } from "@/components/common";
import { t } from "@/i18n";
import { useBookmarks } from "@/hooks/useBookmarks";
import { BookmarkQuestion } from "@/api/bookmarkApi";

import { Box, useSnackbar } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { RiBookmarkFill, RiBookmarkLine } from "@remixicon/react";

const BookmarkToggle: React.FC<{ question: BookmarkQuestion }> = ({
  question,
}) => {
  const { isBookmarked, toggleBookmark } = useBookmarks(question?.questionId);
  const { openSnackbar } = useSnackbar();

  const handleToggle = async () => {
    const nextState = await toggleBookmark(question);
    openSnackbar({
      text: nextState ? t("bookmarks.bookmarked") : t("bookmarks.unbookmarked"),
      type: "default",
      duration: 2000,
    });
  };

  return (
    <Box
      onClick={handleToggle}
      className="w-10 h-10 flex items-center justify-center rounded-full active:scale-90 transition-all cursor-pointer mr-[-8px]"
    >
      {
        isBookmarked ? (
          <RiBookmarkFill
            size={20}
            color={designSystem.colors.brand.info.amber.iconDark}
          />
        ) : (
          <RiBookmarkLine
            size={20}
            color={designSystem.colors.text.secondary}
          />
        )
      }
    </Box>
  );
};

const PraticeBookmarkQuizPage: React.FC = () => {
  const navigate = useNavigate();
  
  // Sử dụng Hook useBookmarks tải danh sách câu hỏi lưu trực tiếp từ API Server
  const { questions, isLoading } = useBookmarks();
  const [practiceQuestions, setPracticeQuestions] = useState<BookmarkQuestion[]>([]);
  const [isShuffled, setIsShuffled] = useState(false);

  useEffect(() => {
    if (!isLoading && !isShuffled) {
      if (questions.length === 0) {
        alert(t("bookmarks.practice.emptyAlert"));
        navigate("/bookmarks");
        return;
      }
      setPracticeQuestions([...questions].sort(() => Math.random() - 0.5));
      setIsShuffled(true);
    }
  }, [isLoading, isShuffled, questions, navigate]);

  if (isLoading || !isShuffled) return <Loading />;

  return (
    <PracticeQuizView
      questions={practiceQuestions}
      title={t("bookmarks.practice.title")}
      onQuit={() => navigate("/bookmarks", { replace: true })}
      onFinish={() => navigate("/bookmarks", { replace: true })}
      quitTitle={t("common.quitTitle")}
      quitDesc={t("common.quitDesc")}
      completeTitle={t("common.completeTitle")}
      completeAlert={t("common.completeAlert")}
      continueButtonText={t("common.continue")}
      finishButtonText={t("common.finish")}
      renderQuestionCardRight={(q) => <BookmarkToggle question={q} />}
    />
  );
};

export default PraticeBookmarkQuizPage;
