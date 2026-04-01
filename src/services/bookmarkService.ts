import { IHistoryDetailOption } from "@/api/examApi";

export interface BookmarkQuestion {
  questionId: string;
  content: string;
  options: IHistoryDetailOption[];
  explanation: string;
  addedAt: number;
}

const getStorageKey = (userId: string | undefined = "default") => {
  const finalId = userId || "default";
  return `bookmarked_questions_${finalId}`;
};

export const bookmarkService = {
  /**
   * Lấy toàn bộ danh sách câu hỏi đã lưu từ localStorage
   */
  getAll: (userId: string | undefined = "default"): BookmarkQuestion[] => {
    try {
      const storageKey = getStorageKey(userId);
      const data = localStorage.getItem(storageKey);
      return data ? JSON.parse(data) : [];
    } catch (err) {
      console.error("Lỗi khi đọc bookmarked questions:", err);
      return [];
    }
  },

  /**
   * Kiểm tra câu hỏi đã được bookmark chưa
   */
  isBookmarked: (questionId: string, userId: string | undefined = "default"): boolean => {
    const all = bookmarkService.getAll(userId);
    return all.some((q) => q.questionId === questionId);
  },

  /**
   * Xóa bookmark theo ID
   */
  remove: (questionId: string, userId: string | undefined = "default"): void => {
    try {
      const storageKey = getStorageKey(userId);
      const current = bookmarkService.getAll(userId);
      const next = current.filter((q) => q.questionId !== questionId);
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch (err) {
      console.error("Lỗi khi remove bookmark:", err);
    }
  },

  /**
   * Thêm/Bỏ bookmark
   */
  toggle: (question: BookmarkQuestion, userId: string | undefined = "default"): boolean => {
    try {
      const storageKey = getStorageKey(userId);
      const current = bookmarkService.getAll(userId);
      const exists = current.some((q) => q.questionId === question.questionId);
      
      let next: BookmarkQuestion[];
      if (exists) {
        next = current.filter((q) => q.questionId !== question.questionId);
      } else {
        next = [question, ...current];
      }
      
      localStorage.setItem(storageKey, JSON.stringify(next));
      return !exists; // Trả về trạng thái sau khi toggle
    } catch (err) {
      console.error("Lỗi khi toggle bookmark:", err);
      return false;
    }
  },

  /**
   * Di chuyển dữ liệu từ guest sang user khi đăng nhập
   */
  migrateGuestData: (targetUserId: string): void => {
    if (!targetUserId || targetUserId === "default") return;
    
    try {
      const guestData = bookmarkService.getAll("default");
      if (guestData.length === 0) return;
      
      const userData = bookmarkService.getAll(targetUserId);
      const merged = [...guestData];
      
      userData.forEach(q => {
        if (!merged.some(m => m.questionId === q.questionId)) {
          merged.push(q);
        }
      });
      
      localStorage.setItem(getStorageKey(targetUserId), JSON.stringify(merged));
      localStorage.removeItem(getStorageKey("default"));
      console.log(`✅ [bookmarkService] Migrated ${guestData.length} items to user ${targetUserId}`);
    } catch (err) {
      console.error("❌ [bookmarkService] Migration failed:", err);
    }
  },

  /**
   * Lấy số lượng câu hỏi bookmark
   */
  getCount: (userId: string | undefined = "default"): number => {
    return bookmarkService.getAll(userId).length;
  },

  /**
   * Xóa toàn bộ kho bookmark
   */
  clearAll: (userId: string | undefined = "default"): void => {
    try {
      const storageKey = getStorageKey(userId);
      localStorage.removeItem(storageKey);
    } catch (err) {
      console.error("Lỗi khi clear bookmarked questions:", err);
    }
  },
};
