import { useState, useEffect } from "react";
import { useAtom } from "jotai";
import { useNavigate } from "react-router-dom";
import { examApi } from "@/api/examApi";
import { storage, STORAGE_KEYS } from "@/utils/storage";
import { useTranslation } from "@/i18n";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { examPageStateAtom } from "@/state/scrollState";
import type { ExamCategory } from "@/components/exams";
import { TourService } from "@/services/TourService";
import { useZaloGatekeeper } from "@/hooks/useZaloGatekeeper";

export interface ILocalCustomExam {
  id: string;
  name: string;
  category: string;
  questions: any[];
  questionOrder: string[];
  startedAt: string;
  userAnswers: any[];
}

const CURRENT_CUSTOM_EXAM_KEY = `${STORAGE_KEYS.CURRENT_CUSTOM_EXAM}`;
const COUNT_CUSTOM_EXAMS_KEY = (category: string) =>
  `${STORAGE_KEYS.CUSTOM_EXAMS_COUNT_PREFIX}${category}`;

// Hook quản lý trạng thái, luồng tạo và xử lý đề thi tự luyện của người dùng
export const useCustomExam = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { scrollContainerRef, handleScroll } = useScrollToTop(300);

  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionMessage, setActionMessage] = useState(t("common.loading"));
  const [error, setError] = useState<string | null>(null);

  const [localExam, setLocalExam] = useState<ILocalCustomExam | null>(null);

  const [nameModalVisible, setNameModalVisible] = useState(false);
  const [customExamName, setCustomExamName] = useState("");

  const [examPageState, setExamPageState] = useAtom(examPageStateAtom);
  const activeTab = examPageState.activeTab;
  const setActiveTab = (tab: ExamCategory) =>
    setExamPageState((prev) => ({ ...prev, activeTab: tab }));

  const [conflictModalVisible, setConflictModalVisible] = useState(false);

  // Khởi tạo Gatekeeper kiểm tra tài khoản liên kết Zalo
  const {
    showLinkModal,
    isLinking,
    requireLink,
    cancelLink,
    handleLinkConfirm,
    isFullyLinked,
  } = useZaloGatekeeper();

  // Đọc thông tin đề thi tự luyện đang làm dở từ bộ nhớ lưu trữ khi khởi tạo màn hình
  useEffect(() => {
    const initData = async () => {
      try {
        setIsLoading(true);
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

  // Khởi động Tour hướng dẫn thi tự luyện sau khi hoàn thành tải dữ liệu ban đầu
  useEffect(() => {
    if (!isLoading) {
      TourService.start("exam");
    }
  }, [isLoading]);

  // Gọi API tạo đề thi tự luyện mới và đồng bộ thông tin lưu trữ tương ứng xuống client
  const handleCreateExam = async (category: string, name?: string) => {
    try {
      setActionMessage(t("exams.actionMsg_create"));
      setIsActionLoading(true);
      const exam = await examApi.createCustomExam(category, name);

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

      const countKey = COUNT_CUSTOM_EXAMS_KEY(category);
      const currentCount = storage.getItem<number>(countKey) || 0;
      storage.setItem(countKey, currentCount + 1);

      navigate("/exams/custom/quiz", { state: { category } });
    } catch (err: any) {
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

  // Tạo danh sách các gợi ý đặt tên đề thi tự luyện dựa trên số lượng đề đã tạo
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

  // Mở modal cấu hình đặt tên đề thi mới và thiết lập tên gợi ý mặc định ban đầu
  const triggerCreateExamFlow = () => {
    requireLink(() => {
      const suggestions = getSuggestions();
      setCustomExamName(suggestions[0]);
      setNameModalVisible(true);
    });
  };

  // Xác nhận đặt tên đề thi và tiến hành gọi hàm khởi tạo đề thi mới
  const handleConfirmCreateName = () => {
    setActionMessage(t("exams.actionMsg_create"));
    setIsActionLoading(true);
    setNameModalVisible(false);
    handleCreateExam(activeTab, customExamName.trim());
  };

  // Gửi yêu cầu xóa đề thi tự luyện hiện tại lên server và dọn dẹp bộ nhớ đệm
  const handleDeleteExam = async () => {
    try {
      setIsDeleting(true);
      try {
        await examApi.deleteCustomExam();
      } catch (apiErr) {
        // Bỏ qua lỗi gọi API xóa trên máy chủ để luôn dọn dẹp bộ nhớ đệm cục bộ
        console.error("Lỗi khi gọi API xóa đề thi:", apiErr);
      }
      storage.removeItem(CURRENT_CUSTOM_EXAM_KEY);
      setLocalExam(null);
      setConflictModalVisible(false);
    } catch (err: any) {
      setError(err.message || t("errors.generic"));
    } finally {
      setIsDeleting(false);
    }
  };

  // Xử lý xung đột khi người dùng muốn xóa đề thi cũ bị kẹt trên server để tạo đề thi mới
  const handleResolveConflict = async () => {
    setConflictModalVisible(false);
    try {
      setActionMessage(t("exams.actionMsg_deleteOld"));
      setIsActionLoading(true);
      try {
        await examApi.deleteCustomExam();
      } catch (deleteErr) {
        // Bỏ qua lỗi gọi API xóa cũ nếu đề không tồn tại trên máy chủ
        console.error("Lỗi khi xóa đề thi cũ:", deleteErr);
      }
      storage.removeItem(CURRENT_CUSTOM_EXAM_KEY);
      setLocalExam(null);

      await handleCreateExam(activeTab, customExamName.trim());
    } catch (err: any) {
      setError(err.message || t("errors.generic"));
      setIsActionLoading(false);
    }
  };

  // Xóa bộ nhớ lưu trữ tạm thời của đề thi tự luyện trên thiết bị để khắc phục lỗi đồng bộ
  const handleClearCache = () => {
    storage.removeItem(CURRENT_CUSTOM_EXAM_KEY);
    setLocalExam(null);
    setError(null);
  };

  return {
    t,
    navigate,
    scrollContainerRef,
    handleScroll,
    isLoading,
    isActionLoading,
    isDeleting,
    actionMessage,
    error,
    setError,
    localExam,
    nameModalVisible,
    setNameModalVisible,
    customExamName,
    setCustomExamName,
    activeTab,
    setActiveTab,
    conflictModalVisible,
    setConflictModalVisible,
    getSuggestions,
    triggerCreateExamFlow,
    handleConfirmCreateName,
    handleDeleteExam,
    handleResolveConflict,
    handleClearCache,
    showLinkModal,
    isLinking,
    cancelLink,
    handleLinkConfirm,
    isFullyLinked,
  };
};
