import { useCallback, useEffect } from "react";
import { atom, useAtom } from "jotai";
import { bookmarkApi, BookmarkQuestion } from "@/api/bookmarkApi";
import { invalidateCacheByPattern } from "@/api/client";
import { useAuth } from "@/contexts";
import { storage } from "@/utils/storage";
import { useTranslation } from "@/i18n";

// --- Định nghĩa các Jotai Atoms dùng chung toàn cục ---
const bookmarksQuestionsAtom = atom<BookmarkQuestion[]>([]);
const bookmarksTotalAtom = atom<number>(0);
const bookmarksIsLoadingAtom = atom<boolean>(true);
const bookmarksIsFirstLoadAtom = atom<boolean>(true);
const bookmarksLastFetchedLangAtom = atom<string>("");

/**
 * Hook tùy chỉnh quản lý trạng thái lưu câu hỏi (Bookmarks) qua API sử dụng Jotai Atomic State.
 * Cung cấp giải pháp đồng bộ hóa trạng thái tức thì 0ms trên mọi màn hình của ứng dụng.
 * @param questionId - ID câu hỏi tùy chọn để theo dõi trạng thái lưu của câu hỏi đơn lẻ
 */
export const useBookmarks = (questionId?: string) => {
  const { user } = useAuth();
  const { currentLanguage } = useTranslation();

  // Sử dụng chung các Atom toàn cục của Jotai
  const [questions, setQuestions] = useAtom(bookmarksQuestionsAtom);
  const [total, setTotal] = useAtom(bookmarksTotalAtom);
  const [isLoading, setIsLoading] = useAtom(bookmarksIsLoadingAtom);
  const [isFirstLoad, setIsFirstLoad] = useAtom(bookmarksIsFirstLoadAtom);
  const [lastFetchedLang, setLastFetchedLang] = useAtom(bookmarksLastFetchedLangAtom);

  /**
   * Tải danh sách câu hỏi đã lưu từ API Server.
   * Xóa bộ đệm cache trước khi gọi để đảm bảo luôn nhận dữ liệu mới nhất.
   */
  const fetchQuestions = useCallback(
    async (force = false) => {
      if (!user?.id) {
        setIsLoading(false);
        return;
      }
      // Chỉ tải từ server ở lần đầu, khi force, hoặc khi đổi ngôn ngữ
      const langChanged = lastFetchedLang !== currentLanguage;
      if (!isFirstLoad && !force && !langChanged) {
        return;
      }

      invalidateCacheByPattern("bookmarked");
      setIsLoading(true);

      try {
        // di chuyển data cũ (migration)
        const storageKey = `bookmarked_questions_${user?.id || "default"}`;
        const localBookmarks = storage.getItem<any[]>(storageKey);
        if (localBookmarks) {
          if (Array.isArray(localBookmarks) && localBookmarks.length > 0) {
            const questionIds = localBookmarks
              .map((q: any) => q.questionId)
              .filter(Boolean);

            if (questionIds.length > 0) {
              console.log(
                "[MIGRATION] Phát hiện dữ liệu bookmark cũ, đang đẩy lên DB...",
                questionIds,
              );
              await bookmarkApi.bulkCreate(questionIds);
              console.log("[MIGRATION] Đẩy lên DB thành công!");
            }
            // Xóa dữ liệu local storage sau khi đẩy lên server thành công
            storage.removeItem(storageKey);
          }
        }
      } catch (migrationError) {
        console.error("[MIGRATION] Thất bại:", migrationError);
      }

      try {
        const { data, total: apiTotal } = await bookmarkApi.getAll();
        setQuestions(data);
        setTotal(apiTotal);
        setIsFirstLoad(false);
        setLastFetchedLang(currentLanguage); // Lưu lại ngôn ngữ đã tải thành công
      } catch (err) {
        console.error("❌ Lỗi khi tải danh sách lưu câu hỏi:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [
      user?.id,
      isFirstLoad,
      lastFetchedLang,
      currentLanguage,
      setQuestions,
      setTotal,
      setIsLoading,
      setIsFirstLoad,
      setLastFetchedLang,
    ],
  );

  // Tự động tải danh sách lưu ở lần đầu tiên hoặc khi thay đổi ngôn ngữ
  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions, currentLanguage]);

  // Kiểm tra trạng thái lưu câu hỏi đồng bộ từ mảng dữ liệu dùng chung (Không lệch kiểu ID)
  const isBookmarked = questionId
    ? questions.some((q) => String(q.questionId) === String(questionId))
    : false;

  /**
   * Lưu hoặc Hủy lưu câu hỏi kết hợp Optimistic UI đồng bộ 0ms qua Jotai
   * @param arg - ID câu hỏi (string) hoặc toàn bộ đối tượng câu hỏi cần lưu
   */
  const toggleBookmark = useCallback(
    async (arg: string | any) => {
      if (!user?.id) return false;
      const qId = typeof arg === "string" ? arg : arg?.questionId || arg?.id;
      if (!qId) {
        console.warn(
          "⚠️ Không tìm thấy ID câu hỏi để thực hiện toggle bookmark:",
          arg,
        );
        return false;
      }

      const currentIsBookmarked = questions.some(
        (q) => String(q.questionId) === String(qId),
      );
      const nextState = !currentIsBookmarked;

      // Sao lưu trạng thái cũ để Rollback nếu gặp sự cố mạng
      const previousQuestions = [...questions];
      const previousTotal = total;

      // --- Cập nhật Optimistic UI đồng bộ trên toàn bộ Atoms ngay lập tức ---
      let updatedQuestions: BookmarkQuestion[];
      if (nextState) {
        const mockQuestion: BookmarkQuestion = {
          questionId: String(qId),
          content: arg.content || "",
          options: arg.options || [],
          explanation: arg.explanation || "",
          addedAt: Date.now(),
        };
        updatedQuestions = [mockQuestion, ...questions];
      } else {
        updatedQuestions = questions.filter(
          (q) => String(q.questionId) !== String(qId),
        );
      }

      setQuestions(updatedQuestions);
      setTotal(updatedQuestions.length);

      try {
        await bookmarkApi.toggle(String(qId), currentIsBookmarked);
        return nextState;
      } catch (err) {
        console.error("❌ Lỗi khi toggle bookmark:", err);
        // Hoàn tác về giá trị cũ nếu thất bại trên mọi màn hình
        setQuestions(previousQuestions);
        setTotal(previousTotal);
        return currentIsBookmarked;
      }
    },
    [user?.id, questions, total, setQuestions, setTotal],
  );

  /**
   * Hủy lưu câu hỏi trực tiếp dựa trên ID đồng bộ toàn cục
   * @param arg - ID của câu hỏi cần xóa hoặc đối tượng câu hỏi
   */
  const removeBookmark = useCallback(
    async (arg: string | any) => {
      if (!user?.id) return;
      const qId = typeof arg === "string" ? arg : arg?.questionId || arg?.id;
      if (!qId) return;

      const previousQuestions = [...questions];
      const previousTotal = total;

      // --- Cập nhật Optimistic UI lập tức ---
      const updatedQuestions = questions.filter(
        (q) => String(q.questionId) !== String(qId),
      );
      setQuestions(updatedQuestions);
      setTotal(updatedQuestions.length);

      try {
        await bookmarkApi.toggle(String(qId), true); // Unbookmark
      } catch (err) {
        console.error("❌ Lỗi khi xóa bookmark:", err);
        setQuestions(previousQuestions);
        setTotal(previousTotal);
      }
    },
    [user?.id, questions, total, setQuestions, setTotal],
  );

  /**
   * Xóa toàn bộ danh sách câu hỏi đã lưu đồng bộ 0ms qua Jotai
   */
  const clearAll = useCallback(async () => {
    if (!user?.id || questions.length === 0) return;

    const previousQuestions = [...questions];
    const previousTotal = total;

    // --- Cập nhật Optimistic UI lập tức về rỗng trên toàn bộ màn hình ---
    setQuestions([]);
    setTotal(0);

    try {
      await bookmarkApi.clearAll();
    } catch (err) {
      console.error("❌ Lỗi khi xóa toàn bộ bookmark:", err);
      setQuestions(previousQuestions);
      setTotal(previousTotal);
    }
  }, [user?.id, questions, total, setQuestions, setTotal]);

  return {
    questions,
    total,
    bookmarkCount: total, // Tương thích ngược với các trang hiển thị cũ
    isLoading,
    isBookmarked,
    toggleBookmark,
    removeBookmark,
    allBookmarks: questions, // Tương thích với các trang hiển thị cũ như QuizPage
    clearAll,
    refetch: () => fetchQuestions(true), // Gọi fetchQuestions(true) để ép buộc kéo dữ liệu từ server
  };
};
export default useBookmarks;
