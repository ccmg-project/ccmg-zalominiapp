import { addRating } from "zmp-sdk";

export const requestAppRating = async (onSuccess?: () => void) => {
  try {
    const hasRated = localStorage.getItem("has_rated_app");
    if (hasRated === "true") {
      return; // Đã đánh giá thành công, không bao giờ làm phiền nữa
    }

    const lastAskStr = localStorage.getItem("last_ask_rating_time");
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
        localStorage.setItem("has_rated_app", "true");
        if (onSuccess) onSuccess();
      },
      fail: () => {
        console.log("Người dùng hủy hoặc lỗi");
        // Lưu lại thời điểm hỏi để 1 tháng sau mới hỏi lại
        localStorage.setItem("last_ask_rating_time", Date.now().toString());
      },
    });
  } catch (error) {
    console.error("Lỗi khi gọi addRating:", error);
  }
};
