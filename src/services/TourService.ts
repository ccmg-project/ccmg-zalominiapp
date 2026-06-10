import { driver, Driver, Side, Alignment } from "driver.js";
import "driver.js/dist/driver.css";
import { t } from "@/i18n";
import { storage, STORAGE_KEYS } from "@/utils/storage";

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
              t("tour.exam.search.desc") || "Tìm nhanh bộ đề theo tên",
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
        {
          element: ".tour-nav-essay",
          popover: {
            title: t("tour.exam.essay_nav.title") || "Chuyển sang Tự luận",
            description:
              t("tour.exam.essay_nav.desc") ||
              "Khi đã làm quen với trắc nghiệm, bấm sang tab Tự luận để rèn luyện kỹ năng phân tích sâu nhé!",
            side: "top" as Side,
            align: "center" as Alignment,
            showButtons: ["previous" as const], // Hide Done button to force click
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
            side: "bottom" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: ".tour-essay-item",
          popover: {
            title: t("tour.essay.detail_nav.title") || "Xem chi tiết",
            description:
              t("tour.essay.detail_nav.desc") ||
              "Lý thuyết luôn cần đi kèm với giải thích sâu sát. Hãy thử click vào một câu hỏi ở trên để xem thử phần đáp án - giải thích của phần Tự luận nhé!",
            side: "bottom" as Side,
            align: "center" as Alignment,
            showButtons: ["previous" as const], // Hide Done button to force click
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
        {
          element: ".tour-nav-account",
          popover: {
            title:
              t("tour.essay_detail.account_nav.title") || "Trang Tài khoản",
            description:
              t("tour.essay_detail.account_nav.desc") ||
              "Và cuối cùng, đừng quên dành một chút thời gian qua mục Tài khoản để cấu hình giao diện & ngôn ngữ sao cho dễ dùng nhé!",
            side: "top" as Side,
            align: "center" as Alignment,
            showButtons: ["previous" as const], // Hide Done button to force click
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
        {
          element: "#tour-btn-support",
          popover: {
            title: t("tour.account.support_nav.title") || "Hỗ trợ khách hàng",
            description:
              t("tour.account.support_nav.desc") ||
              "Khó khăn trong quá trình học? Hãy thử bấm vào mục Chăm sóc khách hàng để tôi hướng dẫn bạn cách liên lạc với đội ngũ hỗ trợ nhé!",
            side: "top" as Side,
            align: "center" as Alignment,
            showButtons: ["previous" as const], // Hide Done button to force click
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
          // Cuộn trước container xuống dưới cùng trước khi highlight để vị trí cutout được tính chính xác
          onHighlightStarted: (element: any) => {
            if (element) {
              const container = element.closest(".overflow-y-auto");
              if (container) {
                container.scrollTop = container.scrollHeight;
              }
            }
          },
        },
      ];
    case "course-selection":
      return [
        {
          element: "#tour-course-selection-list",
          popover: {
            title:
              t("tour.course_selection.list.title") || "Danh sách chuyên đề",
            description:
              t("tour.course_selection.list.desc") ||
              "Toàn bộ chuyên đề ôn luyện được sắp xếp theo thứ tự. Chọn một chuyên đề để bắt đầu!",
            side: "bottom" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: ".tour-course-card",
          popover: {
            title: t("tour.course_selection.card.title") || "Thẻ chuyên đề",
            description:
              t("tour.course_selection.card.desc") ||
              "Mỗi thẻ là một chuyên đề học tập. Bấm vào để xem lý thuyết, làm bài tập và video bài giảng.",
            side: "bottom" as Side,
            align: "center" as Alignment,
            showButtons: ["previous" as const],
          },
        },
      ];
    case "course-hub":
      return [
        {
          element: "#tour-course-hub-hero",
          popover: {
            title: t("tour.course_hub.hero.title") || "Chuyên đề đang học",
            description:
              t("tour.course_hub.hero.desc") ||
              "Đây là tổng quan của chuyên đề bạn đã chọn.",
            side: "bottom" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: "#tour-course-hub-theory",
          popover: {
            title: t("tour.course_hub.theory.title") || "Lý thuyết",
            description:
              t("tour.course_hub.theory.desc") ||
              "Đọc và ôn lại toàn bộ lý thuyết của chuyên đề này.",
            side: "top" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: "#tour-course-hub-practice",
          popover: {
            title: t("tour.course_hub.practice.title") || "Luyện tập",
            description:
              t("tour.course_hub.practice.desc") ||
              "Thực hành với bộ câu hỏi trắc nghiệm theo chuyên đề để kiểm tra kiến thức.",
            side: "top" as Side,
            align: "center" as Alignment,
          },
        },
        {
          element: ".tour-nav-exam",
          popover: {
            title: t("tour.course_hub.exam_nav.title") || "Thi thử ngay!",
            description:
              t("tour.course_hub.exam_nav.desc") ||
              "Đã nắm vững lý thuyết và làm bài luyện tập rồi, giờ hãy click sang tab Thi thử bên dưới để làm các bộ đề trắc nghiệm tổng hợp nhé!",
            side: "top" as Side,
            align: "center" as Alignment,
            showButtons: ["previous" as const], // Hide Done button to force click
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
            window.dispatchEvent(
              new CustomEvent("ccmg_tour_chatbot_highlight", {
                detail: { active: true },
              }),
            );
          },
          onDeselected: () => {
            window.dispatchEvent(
              new CustomEvent("ccmg_tour_chatbot_highlight", {
                detail: { active: false },
              }),
            );
          },
        },
        {
          element: ".tour-nav-courses",
          popover: {
            title: t("tour.home.courses_nav.title") || "Học chuyên đề ngay!",
            description:
              t("tour.home.courses_nav.desc") ||
              "Khám phá trang chủ xong rồi, hãy trỏ sang tab Chuyên đề bên dưới để bắt đầu học tập và ôn luyện theo từng phần nhé!",
            side: "top" as Side,
            align: "center" as Alignment,
            showButtons: ["previous" as const], // Hide Done button to force click
          },
        },
      ];
  }
};

export class TourService {
  private static instance: Driver | null = null;
  private static isProgrammaticShutdown = false;

  static getInstance(page: string): Driver {
    if (this.instance) {
      this.instance.destroy();
    }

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
      onDestroyStarted: () => {
        // Chỉ xóa ccmg_tour_enabled nếu người dùng chủ động tắt tour giữa chừng (không phải chuyển trang tự động)
        if (
          !TourService.isProgrammaticShutdown &&
          TourService.instance?.hasNextStep()
        ) {
          storage.removeItem(STORAGE_KEYS.TOUR_ENABLED);
        }
        TourService.instance?.destroy();
      },
    });
    return this.instance;
  }

  static start(page: string, force = false) {
    if (force) {
      setTimeout(() => {
        this.getInstance(page).drive();
      }, 500);
      return;
    }

    const isEnabled = storage.getItem(STORAGE_KEYS.TOUR_ENABLED) === "true";
    if (!isEnabled) return; // Disabled for first-time users by default

    const storageKey = `${STORAGE_KEYS.TOUR_COMPLETED_PREFIX}${page}`;
    const isCompleted = storage.getItem(storageKey);

    if (!isCompleted) {
      setTimeout(() => {
        this.getInstance(page).drive();
        storage.setItem(storageKey, "true");
      }, 1000); // Delay for page load
    }
  }

  // Hủy bỏ tour hiện tại khi chuyển trang mà không tắt tính năng tour guide
  static shutdown() {
    if (this.instance) {
      this.isProgrammaticShutdown = true;
      this.instance.destroy();
      this.instance = null;
      this.isProgrammaticShutdown = false;
    }
  }

  static reset(page?: string) {
    if (page) {
      storage.removeItem(`${STORAGE_KEYS.TOUR_COMPLETED_PREFIX}${page}`);
    } else {
      const keys = [
        "home",
        "exam",
        "essay",
        "essay-detail",
        "account",
        "support",
        "course-selection",
        "course-hub",
      ];
      keys.forEach((k) => storage.removeItem(`${STORAGE_KEYS.TOUR_COMPLETED_PREFIX}${k}`));
    }
  }
}
