import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loading } from "@/components/common";
import { PracticeQuizView } from "@/components/common";
import { t, useTranslation } from "@/i18n";
import { useBookmarks } from "@/hooks/useBookmarks";
import { BookmarkQuestion } from "@/api/bookmarkApi";

const PraticeBookmarkQuizPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentLanguage } = useTranslation();

  // Sử dụng Hook useBookmarks tải danh sách câu hỏi lưu trực tiếp từ API Server
  const { questions, isLoading } = useBookmarks();
  const [practiceQuestions, setPracticeQuestions] = useState<
    BookmarkQuestion[]
  >([]);
  const [isShuffled, setIsShuffled] = useState(false);


  // Khi thay đổi ngôn ngữ, cho phép xáo trộn lại để nhận dữ liệu dịch mới
  useEffect(() => {
    setIsShuffled(false);
  }, [currentLanguage]);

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
    />
  );
};

export default PraticeBookmarkQuizPage;
