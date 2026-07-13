import { useState, useEffect, useCallback } from "react";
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
  timeLeft?: number;
  lastQuestionIndex?: number;
}

const CURRENT_CUSTOM_EXAM_KEY = (category: string) =>
  `${STORAGE_KEYS.CURRENT_CUSTOM_EXAM}_${category}`;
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

  // Cập nhật tab chuyên đề hoạt động và nạp ngay dữ liệu đề thi tự luyện tương ứng để tránh lệch pha render
  const setActiveTab = (tab: ExamCategory) => {
    setExamPageState((prev) => ({ ...prev, activeTab: tab }));
    try {
      const key = CURRENT_CUSTOM_EXAM_KEY(tab);
      const localData = storage.getItem<ILocalCustomExam>(key);
      if (localData && localData.questions && Array.isArray(localData.questions)) {
        setLocalExam(localData);
      } else {
        setLocalExam(null);
      }
    } catch (err) {
      console.error("Lỗi khi chuyển tab và đọc dữ liệu đề thi:", err);
      setLocalExam(null);
    }
  };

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

  // Đọc thông tin đề thi từ bộ nhớ tạm dựa trên tab hiện tại đang chọn
  const loadLocalExam = useCallback(() => {
    try {
      const key = CURRENT_CUSTOM_EXAM_KEY(activeTab);
      const localData = storage.getItem<ILocalCustomExam>(key);

      if (localData) {
        if (localData.questions && Array.isArray(localData.questions)) {
          setLocalExam(localData);
        } else {
          storage.removeItem(key);
          setLocalExam(null);
        }
      } else {
        setLocalExam(null);
      }
    } catch (err: any) {
      setError(err.message || t("exams.fetchError"));
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, t]);

  // Đọc thông tin đề thi tự luyện khi khởi tạo trang hoặc khi chuyển tab
  useEffect(() => {
    loadLocalExam();
  }, [loadLocalExam]);

  // Lắng nghe sự kiện lưu/cập nhật phiên thi để đồng bộ dữ liệu thời gian thực
  useEffect(() => {
    const handleSessionUpdate = () => {
      loadLocalExam();
    };

    window.addEventListener("examSessionUpdated", handleSessionUpdate);
    return () => {
      window.removeEventListener("examSessionUpdated", handleSessionUpdate);
    };
  }, [loadLocalExam]);

  // Tự động cập nhật tên đề thi gợi ý mặc định mỗi khi người dùng chuyển đổi tab chuyên đề hoặc dữ liệu tải xong
  useEffect(() => {
    if (!isLoading && !localExam) {
      const suggestions = getSuggestions();
      setCustomExamName(suggestions[0] || "");
    }
  }, [activeTab, isLoading, localExam]);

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
      storage.setItem(CURRENT_CUSTOM_EXAM_KEY(category), localData);
      setLocalExam(localData);

      // Chỉ tăng số thứ tự gợi ý nếu tên đề thi không trống
      if (name && name.trim() !== "") {
        const countKey = COUNT_CUSTOM_EXAMS_KEY(category);
        const currentCount = storage.getItem<number>(countKey) || 0;
        storage.setItem(countKey, currentCount + 1);
      }

      navigate(`/exams/custom/quiz?category=${category}`, { state: { category } });
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "";
      const normalizedMsg = errMsg
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
      if (
        normalizedMsg.includes("ban da co de thi tuy chinh") ||
        errMsg.includes("Bạn đã có đề thi tùy chỉnh")
      ) {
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

  // Khởi chạy luồng tạo đề thi bằng cách kiểm tra liên kết tài khoản và gọi API khởi tạo
  const triggerCreateExamFlow = () => {
    requireLink(() => {
      handleCreateExam(activeTab, customExamName.trim());
    });
  };

  // Gửi yêu cầu xóa đề thi tự luyện hiện tại lên server và dọn dẹp bộ nhớ đệm
  const handleDeleteExam = async () => {
    try {
      setIsDeleting(true);
      try {
        await examApi.deleteCustomExam(activeTab);
      } catch (apiErr) {
        // Bỏ qua lỗi gọi API xóa trên máy chủ để luôn dọn dẹp bộ nhớ đệm cục bộ
        console.error("Lỗi khi gọi API xóa đề thi:", apiErr);
      }
      storage.removeItem(CURRENT_CUSTOM_EXAM_KEY(activeTab));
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
        await examApi.deleteCustomExam(activeTab);
      } catch (deleteErr) {
        // Bỏ qua lỗi gọi API xóa cũ nếu đề không tồn tại trên máy chủ
        console.error("Lỗi khi xóa đề thi cũ:", deleteErr);
      }
      storage.removeItem(CURRENT_CUSTOM_EXAM_KEY(activeTab));
      setLocalExam(null);

      await handleCreateExam(activeTab, customExamName.trim());
    } catch (err: any) {
      setError(err.message || t("errors.generic"));
      setIsActionLoading(false);
    }
  };

  // Xóa bộ nhớ lưu trữ tạm thời của đề thi tự luyện trên thiết bị để khắc phục lỗi đồng bộ
  const handleClearCache = () => {
    storage.removeItem(CURRENT_CUSTOM_EXAM_KEY(activeTab));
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
    // handleConfirmCreateName,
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
