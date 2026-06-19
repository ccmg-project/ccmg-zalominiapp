import { useState, useEffect } from "react";
import { useAtom } from "jotai";
import { Page, Box, Text, Modal, Spinner } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { examApi } from "@/api/examApi";
import { ExamHeader, ExamStatistics, ExamTabBar } from "@/components/exams";
import type { ExamCategory } from "@/components/exams";
import { Loading, DesignedBy } from "@/components/common";
import { designSystem } from "@/constants/designSystem";
import { TourService } from "@/services/TourService";
import { useTranslation } from "@/i18n";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { examPageStateAtom } from "@/state/scrollState";
import CustomButton from "@/components/common/ui/CustomButton";
import CustomModal from "@/components/common/modals/Modal";

interface ILocalCustomExam {
  id: string;
  name: string;
  category: string;
  questions: any[];
  questionOrder: string[];
  startedAt: string;
  userAnswers: any[];
}

/**
 * ExamPage Component
 * Quản lý và hiển thị chức năng thi tự luyện ngẫu nhiên theo 2 danh mục
 */
const ExamsPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { scrollContainerRef, handleScroll } = useScrollToTop(300);

  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionMessage, setActionMessage] = useState(t("common.loading"));
  const [error, setError] = useState<string | null>(null);

  // Trạng thái đề thi tự luyện lưu ở LocalStorage
  const [localExam, setLocalExam] = useState<ILocalCustomExam | null>(null);

  // Thống kê lịch sử thi của user
  const [completedCount, setCompletedCount] = useState(0);

  // State quản lý Modal nhập tên đề thi tự luyện
  const [nameModalVisible, setNameModalVisible] = useState(false);
  const [customExamName, setCustomExamName] = useState("");

  // Tab đang hoạt động: CO_SO hoặc CHUYEN_MON lưu qua Atom để giữ trạng thái khi chuyển page
  const [examPageState, setExamPageState] = useAtom(examPageStateAtom);
  const activeTab = examPageState.activeTab;
  const setActiveTab = (tab: ExamCategory) =>
    setExamPageState((prev) => ({ ...prev, activeTab: tab }));

  // State quản lý Modal tranh chấp đề thi (khi DB có đề nhưng client mất cache)
  const [conflictModalVisible, setConflictModalVisible] = useState(false);

  // Đọc dữ liệu ban đầu
  useEffect(() => {
    const initData = async () => {
      try {
        setIsLoading(true);
        // Đọc local storage
        const localData = localStorage.getItem("CURRENT_CUSTOM_EXAM");
        if (localData) {
          try {
            setLocalExam(JSON.parse(localData));
          } catch (e) {
            localStorage.removeItem("CURRENT_CUSTOM_EXAM");
          }
        }

        // Lấy lịch sử để đếm số đề đã hoàn thành
        const historyList = await examApi.getHistoryList();
        setCompletedCount(historyList.length);
      } catch (err: any) {
        setError(err.message || t("exams.fetchError"));
      } finally {
        setIsLoading(false);
      }
    };

    initData();
  }, []);

  // Kích hoạt Tour hướng dẫn
  useEffect(() => {
    if (!isLoading) {
      TourService.start("exam");
    }
  }, [isLoading]);

  // Xử lý tạo đề thi mới
  const handleCreateExam = async (category: string, name?: string) => {
    try {
      setActionMessage(t("exams.actionMsg_create"));
      setIsActionLoading(true);
      const exam = await examApi.createCustomExam(category, name);

      // Lưu thông tin đề thi vào LocalStorage
      const localData: ILocalCustomExam = {
        id: exam.id,
        name: exam.name,
        category: category,
        questions: Object.values(exam.questions),
        questionOrder: Object.keys(exam.questions),
        startedAt: new Date().toISOString(),
        userAnswers: [],
      };
      localStorage.setItem("CURRENT_CUSTOM_EXAM", JSON.stringify(localData));
      setLocalExam(localData);

      // Đi thẳng tới màn hình làm bài
      navigate("/exams/custom/quiz", { state: { category } });
    } catch (err: any) {
      // Nếu server báo đã có đề thi tồn tại
      const errMsg = err.response?.data?.message || err.message || "";
      if (errMsg.includes("Ban da co de thi tuy chinh")) {
        setConflictModalVisible(true);
      } else {
        setError(errMsg || t("errors.generic"));
      }
    } finally {
      setIsActionLoading(false);
    }
  };

  // Lấy các gợi ý đặt tên theo phương án A (Thứ tự số đề đã làm)
  const getSuggestions = () => {
    const categoryLabel = activeTab === "CO_SO" 
      ? t("exams.tabs.CO_SO") 
      : t("exams.tabs.CHUYEN_MON");
    const nextNumber = completedCount + 1;
    return [
      t("exams.suggestionPrefix_practice", { category: categoryLabel, number: nextNumber }),
      t("exams.suggestionPrefix_exam", { category: categoryLabel, number: nextNumber }),
      t("exams.suggestionPrefix_exercise", { category: categoryLabel, number: nextNumber }),
    ];
  };

  // Kích hoạt flow tạo đề thi mới bằng cách hiển thị modal đặt tên
  const triggerCreateExamFlow = () => {
    const suggestions = getSuggestions();
    setCustomExamName(suggestions[0]);
    setNameModalVisible(true);
  };

  const handleConfirmCreateName = () => {
    setActionMessage(t("exams.actionMsg_create"));
    setIsActionLoading(true);
    setNameModalVisible(false);
    handleCreateExam(activeTab, customExamName.trim());
  };

  // Xử lý hủy đề thi đang làm dở
  const handleDeleteExam = async () => {
    try {
      setIsDeleting(true);
      await examApi.deleteCustomExam();
      localStorage.removeItem("CURRENT_CUSTOM_EXAM");
      setLocalExam(null);
      setConflictModalVisible(false);
    } catch (err: any) {
      setError(err.message || t("errors.generic"));
    } finally {
      setIsDeleting(false);
    }
  };

  // Xác nhận giải quyết tranh chấp (Hủy đề cũ kẹt trên DB để tạo đề mới)
  const handleResolveConflict = async () => {
    setConflictModalVisible(false);
    try {
      setActionMessage(t("exams.actionMsg_deleteOld"));
      setIsActionLoading(true);
      // Xóa đề cũ trên database
      await examApi.deleteCustomExam();
      localStorage.removeItem("CURRENT_CUSTOM_EXAM");

      // Đóng modal trạng thái trước khi hiển thị modal đặt tên để tránh chồng chéo
      setIsActionLoading(false);

      // Mở modal đặt tên cho đề mới
      const suggestions = getSuggestions();
      setCustomExamName(suggestions[0]);
      setNameModalVisible(true);
    } catch (err: any) {
      setError(err.message || t("errors.generic"));
      setIsActionLoading(false);
    }
  };

  // Loading Screen
  if (isLoading) {
    return (
      <Page
        className="relative flex flex-col h-screen"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <ExamHeader title={t("exams.title")} />
        <Loading />
      </Page>
    );
  }

  // Error Screen
  if (error) {
    return (
      <Page
        className="relative flex flex-col h-screen"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <ExamHeader title={t("exams.title")} />
        <Box className="flex-1 flex items-center justify-center px-6">
          <Box className="text-center">
            <Text
              className="font-semibold mb-2"
              style={{ color: designSystem.colors.text.error }}
            >
              {t("exams.errorLoading")}
            </Text>
            <Text
              className="text-sm"
              style={{ color: designSystem.colors.text.secondary }}
            >
              {error}
            </Text>
            <CustomButton
              label={t("errors.networkStatus.retry")}
              onClick={() => {
                setError(null);
                window.location.reload();
              }}
              className="bg-[#202244] text-white"
            />
          </Box>
        </Box>
      </Page>
    );
  }

  return (
    <Page
      className="relative flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      <ExamHeader
        title={t("exams.title")}
        showBack={true}
        onBack={() => navigate("/")}
      />

      {/* Tab Bar - Cơ sở / Chuyên môn */}
      <ExamTabBar
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
      />

      <Box
        ref={scrollContainerRef as any}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto pb-20 px-4 pt-4 no-scrollbar"
      >
        {/* Thống kê số lượng đề đã luyện */}
        <ExamStatistics
          totalExams={completedCount}
          completedExams={completedCount}
        />

        {/* Nội dung tương ứng theo trạng thái LocalStorage và activeTab */}
        {localExam && localExam.category === activeTab ? (
          // Trường hợp user có đề thi cùng loại đang làm dở
          <Box className="bg-white rounded-3xl p-6 shadow-md border border-gray-100 flex flex-col items-center text-center mt-4">
            <Box className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center mb-4">
              <span className="text-orange-500 text-2xl">⏳</span>
            </Box>
            <Text className="text-lg font-bold text-gray-800 mb-2">
              {t("exams.resumeTitle")}
            </Text>
            <Text className="text-sm text-gray-500 mb-6 px-2">
              {t("exams.resumeDesc", { name: localExam.name })}
            </Text>

            <Box className="w-full flex flex-col gap-3">
              <CustomButton
                label={t("exams.resumeBtn")}
                onClick={() =>
                  navigate("/exams/custom/quiz", {
                    state: { category: activeTab },
                  })
                }
                className="bg-[#202244] text-white"
                disabled={isDeleting}
              />
              <button
                onClick={handleDeleteExam}
                disabled={isDeleting}
                className="w-full py-3 rounded-full text-red-500 font-semibold border border-red-200 hover:bg-red-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                    {t("exams.deleting")}
                  </>
                ) : (
                  t("exams.deleteBtn")
                )}
              </button>
            </Box>
          </Box>
        ) : (
          // Trường hợp tạo đề mới
          <Box className="bg-white rounded-3xl p-6 shadow-md border border-gray-100 mt-4 flex flex-col items-center text-center">
            <Box className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
              <span className="text-blue-500 text-2xl">📝</span>
            </Box>
            <Text className="text-lg font-bold text-gray-800 mb-1">
              {activeTab === "CO_SO"
                ? t("exams.startCardTitle_CO_SO")
                : t("exams.startCardTitle_CHUYEN_MON")}
            </Text>
            <Text className="text-sm text-gray-500 mb-4 px-2">
              {activeTab === "CO_SO"
                ? t("exams.startCardDesc_CO_SO")
                : t("exams.startCardDesc_CHUYEN_MON")}
            </Text>

            {/* Hiển thị chi tiết cấu trúc chuyên đề cho sinh động */}
            <Box className="w-full bg-gray-50 rounded-2xl p-4 mb-6 text-left border border-gray-100">
              <Text className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                {t("exams.structureTitle")}
              </Text>
              <Box className="flex justify-between items-center py-1.5 border-b border-gray-100">
                <Text className="text-sm text-gray-600">{t("exams.totalQuestions")}</Text>
                <Text className="text-sm font-semibold text-gray-800">
                  {t("exams.questionsCount")}
                </Text>
              </Box>
              <Box className="flex justify-between items-center py-1.5 border-b border-gray-100">
                <Text className="text-sm text-gray-600">{t("exams.durationLabel")}</Text>
                <Text className="text-sm font-semibold text-gray-800">
                  {t("exams.durationValue")}
                </Text>
              </Box>
              <Box className="flex justify-between items-center py-1.5">
                <Text className="text-sm text-gray-600">{t("exams.scopeLabel")}</Text>
                <Text className="text-sm font-semibold text-gray-800">
                  {activeTab === "CO_SO"
                    ? t("exams.scopeValue_CO_SO")
                    : t("exams.scopeValue_CHUYEN_MON")}
                </Text>
              </Box>
            </Box>

            <CustomButton
              label={t("exams.createBtn")}
              onClick={triggerCreateExamFlow}
              className="bg-[#202244] text-white"
            />
          </Box>
        )}

        <DesignedBy />
      </Box>

      {/* Modal nhập tên đề thi tự luyện */}
      <Modal
        visible={nameModalVisible}
        title={t("exams.modalNameTitle")}
        onClose={() => setNameModalVisible(false)}
        actions={[
          {
            text: t("exams.cancelBtn"),
            onClick: () => setNameModalVisible(false),
          },
          {
            text: t("exams.createBtn"),
            onClick: handleConfirmCreateName,
            highLight: true,
          },
        ]}
      >
        <Box className="px-2 pt-4 pb-2">
          <input
            type="text"
            value={customExamName}
            onChange={(e) => setCustomExamName(e.target.value)}
            placeholder={t("exams.modalNamePlaceholder")}
            className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm font-medium text-gray-800 bg-gray-50 mb-3"
            style={{ fontFamily: "Lexend" }}
            autoFocus
          />

          <Text className="text-xs text-gray-400 font-semibold mb-2 block">
            {t("exams.modalNameSuggestion")}
          </Text>
          <Box className="flex flex-wrap gap-2">
            {getSuggestions().map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => setCustomExamName(suggestion)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                  customExamName === suggestion
                    ? "bg-[#202244] text-white border-[#202244]"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                }`}
                style={{ fontFamily: "Lexend" }}
              >
                {suggestion}
              </button>
            ))}
          </Box>
        </Box>
      </Modal>

      {/* Modal giải quyết tranh chấp (kẹt đề thi trên server) */}
      <CustomModal
        visible={conflictModalVisible}
        title={t("exams.conflictTitle")}
        message={t("exams.conflictMessage")}
        onClose={() => setConflictModalVisible(false)}
        actions={[
          {
            text: t("exams.conflictIgnore"),
            onClick: () => setConflictModalVisible(false),
          },
          {
            text: t("exams.conflictConfirm"),
            onClick: handleResolveConflict,
            highLight: true,
            danger: true,
          },
        ]}
      />

      {/* Modal báo trạng thái đang xử lý (tạo/xóa đề thi) */}
      <Modal visible={isActionLoading} onClose={() => {}} maskClosable={false}>
        <Box className="flex flex-col items-center justify-center py-4 text-center">
          <Spinner />
          <Text className="text-sm font-semibold text-gray-700">
            {actionMessage}
          </Text>
          <Text className="text-xs text-gray-400 mt-1">
            {t("exams.loadingWait")}
          </Text>
        </Box>
      </Modal>
    </Page>
  );
};

export default ExamsPage;
