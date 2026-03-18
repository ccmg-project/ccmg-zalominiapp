import { driver, Driver, Side, Alignment } from "driver.js";
import "driver.js/dist/driver.css";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";

const getTourConfig = (page: string) => {
  switch (page) {
    case "exam":
      return [
        {
          element: "#tour-exam-tabs",
          popover: {
            title: t("tour.exam.tabs.title") || "Danh mục bộ đề",
            description:
              t("tour.exam.tabs.desc") ||
              "Chuyển đổi giữa kiến thức Cơ sở và Chuyên môn.",
            side: "bottom" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: "#tour-exam-stats",
          popover: {
            title: t("tour.exam.stats.title") || "Tiến độ ôn thi",
            description:
              t("tour.exam.stats.desc") ||
              "Theo dõi số lượng đề đã hoàn thành trong danh mục này.",
            side: "bottom" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: "#tour-exam-search",
          popover: {
            title: t("tour.exam.search.title") || "Tìm kiếm",
            description:
              t("tour.exam.search.desc") ||
              "Tìm nhanh bộ đề theo tên hoặc nội dung.",
            side: "bottom" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: "#tour-exam-filter",
          popover: {
            title: t("tour.exam.filter.title") || "Bộ lọc & Sắp xếp",
            description:
              t("tour.exam.filter.desc") ||
              "Sắp xếp theo thời gian hoặc lọc đề theo trạng thái đã làm.",
            side: "top" as Side,
            align: "center" as Alignment,
          },
        },
      ];
    case "essay":
      return [
        {
          element: "#tour-essay-search",
          popover: {
            title: t("tour.essay.search.title") || "Tìm kiếm tự luận",
            description:
              t("tour.essay.search.desc") ||
              "Tìm nhanh câu hỏi tự luận theo từ khóa.",
            side: "bottom" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: "#tour-essay-tabs",
          popover: {
            title: t("tour.essay.tabs.title") || "Phân loại kiến thức",
            description:
              t("tour.essay.tabs.desc") ||
              "Chọn nhóm câu hỏi Cơ sở hoặc Chuyên môn.",
            side: "bottom" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: "#tour-essay-list",
          popover: {
            title: t("tour.essay.list.title") || "Nội dung ôn tập",
            description:
              t("tour.essay.list.desc") ||
              "Danh sách các câu hỏi tự luận kèm nội dung chi tiết.",
            side: "top" as Side,
            align: "center" as Alignment,
          },
        },
      ];
    case "essay-detail":
      return [
        {
          element: "#tour-essay-detail-header",
          popover: {
            title: t("tour.essay_detail.header.title") || "Tiến độ trả lời",
            description:
              t("tour.essay_detail.header.desc") ||
              "Theo dõi số thứ tự câu hỏi và thanh tiến trình.",
            side: "bottom" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: "#tour-essay-detail-content",
          popover: {
            title: t("tour.essay_detail.content.title") || "Nội dung & Gợi ý",
            description:
              t("tour.essay_detail.content.desc") ||
              "Đọc kỹ câu hỏi và các từ khóa gợi ý quan trọng.",
            side: "bottom" as Side,
            align: "center" as Alignment,
          },
        },
        {
          popover: {
            title: t("tour.essay_detail.next.title") || "Điều hướng",
            description:
              t("tour.essay_detail.next.desc") ||
              "Vuốt để chuyển sang câu hỏi tiếp theo",
            side: "top" as Side,
            align: "center" as Alignment,
          },
        },
      ];
    case "account":
      return [
        {
          element: "#tour-account-profile",
          popover: {
            title: t("tour.account.profile.title") || "Thông tin cá nhân",
            description:
              t("tour.account.profile.desc") ||
              "Xem lại thông tin tên và ID người dùng của bạn.",
            side: "bottom" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: "#tour-account-menu",
          popover: {
            title: t("tour.account.menu.title") || "Tùy chỉnh & Hỗ trợ",
            description:
              t("tour.account.menu.desc") ||
              "Thay đổi ngôn ngữ, xem điều khoản hoặc gửi góp ý cho chúng tôi.",
            side: "top" as Side,
            align: "center" as Alignment,
          },
        },
      ];
    case "support":
      return [
        {
          element: "#tour-support-channels",
          popover: {
            title: t("tour.support.channels.title") || "Kênh hỗ trợ",
            description:
              t("tour.support.channels.desc") ||
              "Liên hệ trực tiếp qua Zalo OA hoặc liên kết số điện thoại để nhận thông báo.",
            side: "bottom" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: "#tour-support-topics",
          popover: {
            title: t("tour.support.topics.title") || "Chủ đề phổ biến",
            description:
              t("tour.support.topics.desc") ||
              "Tìm kiếm nhanh các hướng dẫn ôn thi và giải đáp thắc mắc tài khoản.",
            side: "top" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: "#tour-support-faq",
          popover: {
            title: t("tour.support.faq.title") || "Câu hỏi thường gặp",
            description:
              t("tour.support.faq.desc") ||
              "Tổng hợp các câu hỏi và câu trả lời giúp bạn làm quen với ứng dụng.",
            side: "top" as Side,
            align: "center" as Alignment,
          },
        },
      ];
    case "home":
    default:
      return [
        {
          element: "#tour-menu-icon",
          popover: {
            title: t("tour.home.menu.title") || "Menu mở rộng",
            description:
              t("tour.home.menu.desc") ||
              "Khám phá thêm nhiều tính năng khác tại đây.",
            side: "bottom" as Side,
            align: "start" as Alignment,
          },
        },
        {
          element: "#tour-announcements",
          popover: {
            title: t("tour.home.announcements.title") || "Thông báo",
            description:
              t("tour.home.announcements.desc") ||
              "Cập nhật những tin tức và sự kiện mới nhất.",
            side: "bottom" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: "#tour-categories",
          popover: {
            title: t("tour.home.categories.title") || "Truy cập nhanh",
            description:
              t("tour.home.categories.desc") ||
              "Vào nhanh các mục Thi thử, Bài viết, Lịch sử...",
            side: "top" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: "#tour-chatbot",
          popover: {
            title: t("tour.home.chatbot.title") || "Trợ lý ảo CCMG",
            description:
              t("tour.home.chatbot.desc") ||
              "Hỏi đáp trực tiếp với AI về kiến thức thi cử và các vấn đề liên quan.",
            side: "left" as Side,
            align: "center" as Alignment,
          },
          onHighlighted: () => {
            window.dispatchEvent(new CustomEvent("ccmg_tour_chatbot_highlight", { detail: { active: true } }));
          },
          onDeselected: () => {
            window.dispatchEvent(new CustomEvent("ccmg_tour_chatbot_highlight", { detail: { active: false } }));
          },
        },
      ];
  }
};

export class TourService {
  private static instance: Driver | null = null;
  private static currentPage: string | null = null;

  static getInstance(page: string): Driver {
    if (!this.instance || this.currentPage !== page) {
      this.currentPage = page;
      this.instance = driver({
        showProgress: true,
        animate: true,
        allowClose: true,
        overlayColor: "rgba(0, 0, 0, 0.75)",
        progressText: t("tour.progress") || "Bước {{current}} trên {{total}}",
        nextBtnText: t("tour.next") || "Tiếp tục",
        prevBtnText: t("tour.prev") || "Quay lại",
        doneBtnText: t("tour.done") || "Xong",
        popoverClass: "driverjs-popover-custom",
        steps: getTourConfig(page),
      });
    }
    return this.instance;
  }

  static start(page: string, force = false) {
    const storageKey = `ccmg_tour_completed_${page}`;
    const isCompleted = localStorage.getItem(storageKey);

    if (!isCompleted || force) {
      setTimeout(() => {
        this.getInstance(page).drive();
        localStorage.setItem(storageKey, "true");
      }, 1000); // Delay for page load
    }
  }

  static reset(page?: string) {
    if (page) {
      localStorage.removeItem(`ccmg_tour_completed_${page}`);
    } else {
      const keys = [
        "home",
        "exam",
        "essay",
        "essay-detail",
        "account",
        "support",
      ];
      keys.forEach((k) => localStorage.removeItem(`ccmg_tour_completed_${k}`));
    }
  }
}
