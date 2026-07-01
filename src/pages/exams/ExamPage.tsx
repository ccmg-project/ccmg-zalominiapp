import { useState, useEffect } from "react";
import { useAtom } from "jotai";
import { Page, Box, Text, Modal, Spinner } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { examApi } from "@/api/examApi";
import {
  ExamHeader,
  ExamTabBar,
  ResumeExamCard,
  CreateExamCard,
  NameModal,
} from "@/components/exams";
import type { ExamCategory } from "@/components/exams";
import { Loading, DesignedBy } from "@/components/common";
import { designSystem } from "@/constants/designSystem";
import { TourService } from "@/services/TourService";
import { storage, STORAGE_KEYS } from "@/utils/storage";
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

// Key cho LocalStorage
const CURRENT_CUSTOM_EXAM_KEY = `${STORAGE_KEYS.CURRENT_CUSTOM_EXAM}`;
const COUNT_CUSTOM_EXAMS_KEY = (category: string) =>
  `${STORAGE_KEYS.CUSTOM_EXAMS_COUNT_PREFIX}${category}`;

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
        // Đọc native storage
        const localData = storage.getItem<ILocalCustomExam>(
          CURRENT_CUSTOM_EXAM_KEY,
        );

        if (localData) {
          if (localData.questions && Array.isArray(localData.questions)) {
            setLocalExam(localData);
          } else {
            storage.removeItem(CURRENT_CUSTOM_EXAM_KEY);
          }
        }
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
      storage.setItem(CURRENT_CUSTOM_EXAM_KEY, localData);
      setLocalExam(localData);

      // Tăng số lượng đề tự luyện đã tạo thành công cho danh mục này ở storage
      const countKey = COUNT_CUSTOM_EXAMS_KEY(category);
      const currentCount = storage.getItem<number>(countKey) || 0;
      storage.setItem(countKey, currentCount + 1);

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

  // Lấy các gợi ý đặt tên theo số lượng đề tự luyện đã tạo từ localStorage
  const getSuggestions = () => {
    const categoryLabel =
      activeTab === "CO_SO"
        ? t("exams.tabs.CO_SO")
        : t("exams.tabs.CHUYEN_MON");

    const countKey = COUNT_CUSTOM_EXAMS_KEY(activeTab);
    const currentCount = storage.getItem<number>(countKey) || 0;
    const nextNumber = currentCount + 1;

    return [
      t("exams.suggestionPrefix_practice", {
        category: categoryLabel,
        number: nextNumber,
      }),
      t("exams.suggestionPrefix_exam", {
        category: categoryLabel,
        number: nextNumber,
      }),
      t("exams.suggestionPrefix_exercise", {
        category: categoryLabel,
        number: nextNumber,
      }),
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
      storage.removeItem(CURRENT_CUSTOM_EXAM_KEY);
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
      storage.removeItem(CURRENT_CUSTOM_EXAM_KEY);
      setLocalExam(null);

      // Tự động tạo đề mới với tên đã nhập trước đó ở NameModal để tránh hiển thị modal đặt tên lần 2
      await handleCreateExam(activeTab, customExamName.trim());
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
        {/* Nội dung tương ứng theo trạng thái LocalStorage và activeTab */}
        {localExam && localExam.category === activeTab ? (
          <ResumeExamCard
            examName={localExam.name}
            onContinue={() =>
              navigate("/exams/custom/quiz", {
                state: { category: activeTab },
              })
            }
            onDelete={handleDeleteExam}
            isDeleting={isDeleting}
          />
        ) : (
          <CreateExamCard
            activeTab={activeTab}
            onCreate={triggerCreateExamFlow}
          />
        )}

        <DesignedBy />
      </Box>

      {/* Modal nhập tên đề thi tự luyện */}
      <NameModal
        visible={nameModalVisible}
        onClose={() => setNameModalVisible(false)}
        value={customExamName}
        onChange={setCustomExamName}
        suggestions={getSuggestions()}
        onConfirm={handleConfirmCreateName}
      />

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
