import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  wrongQuestionsService,
  WrongQuestion,
} from "@/services/wrongQuestionsService";
import { useAuth } from "@/contexts";
import { Loading } from "@/components/common";
import { PracticeQuizView } from "@/components/common";
import { t } from "@/i18n";

const PracticeWrongAnswerPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [questions, setQuestions] = useState<WrongQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const isFirstLoad = React.useRef(true);

  // Initialize data
  useEffect(() => {
    if (!isFirstLoad.current) return;
    isFirstLoad.current = false;

    const data = wrongQuestionsService.getAll(user?.id);
    if (data.length === 0) {
      alert(t("wrongQuestions.practice.emptyAlert"));
      navigate("/wrong-questions");
      return;
    }
    setQuestions(data);
    setIsLoading(false);
  }, [user?.id, navigate]);

  const handleAnswerCorrect = (questionId: string) => {
    wrongQuestionsService.remove(questionId, user?.id);
  };

  if (isLoading) return <Loading />;

  return (
    <PracticeQuizView
      questions={questions}
      title={t("wrongQuestions.practice.title")}
      onAnswerCorrect={handleAnswerCorrect}
      onQuit={() => navigate("/wrong-questions", { replace: true })}
      onFinish={() => navigate("/wrong-questions", { replace: true })}
      quitTitle={t("wrongQuestions.practice.quitTitle")}
      quitDesc={t("wrongQuestions.practice.quitDesc")}
      completeTitle={t("wrongQuestions.practice.completeTitle")}
      completeAlert={t("wrongQuestions.practice.completeAlert")}
      continueButtonText={t("wrongQuestions.practice.continue")}
      finishButtonText={t("wrongQuestions.practice.finish")}
    />
  );
};

export default PracticeWrongAnswerPage;
