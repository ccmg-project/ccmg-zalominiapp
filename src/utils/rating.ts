import { addRating } from "zmp-sdk";
import { storage, STORAGE_KEYS } from "@/utils/storage";

export const requestAppRating = async (onSuccess?: () => void) => {
  try {
    const hasRated = storage.getItem<string>(STORAGE_KEYS.HAS_RATED_APP);
    if (hasRated === "true") {
      return; // Đã đánh giá thành công, không bao giờ làm phiền nữa
    }

    const lastAskStr = storage.getItem<string>(STORAGE_KEYS.LAST_ASK_RATING_TIME);
    if (lastAskStr) {
      const lastAskTime = parseInt(lastAskStr, 10);
      const oneMonthInMs = 30 * 24 * 60 * 60 * 1000;
      // Nếu đã hỏi trong vòng 1 tháng qua, bỏ qua không hỏi lại
      if (Date.now() - lastAskTime < oneMonthInMs) {
        return;
      }
    }

    // Gọi API của Zalo
    await addRating({
      success: () => {
        console.log("Đánh giá thành công!");
        storage.setItem(STORAGE_KEYS.HAS_RATED_APP, "true");
        if (onSuccess) onSuccess();
      },
      fail: () => {
        console.log("Người dùng hủy hoặc lỗi");
        // Lưu lại thời điểm hỏi để 1 tháng sau mới hỏi lại
        storage.setItem(STORAGE_KEYS.LAST_ASK_RATING_TIME, Date.now().toString());
      },
    });
  } catch (error) {
    console.error("Lỗi khi gọi addRating:", error);
  }
};
