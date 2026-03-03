import { MenuItem } from "@/types/MenuItem";
import { t } from "@/i18n";

/**
 * Navigation menu items configuration
 * Trả về array mới mỗi lần gọi để đảm bảo t() re-evaluate khi đổi ngôn ngữ
 */
export const getNavigationMenuItems = (): MenuItem[] => [
  {
    icon: "zi-home",
    title: t("navigation.home"),
    path: "/",
  },
  {
    icon: "zi-bookmark",
    title: t("navigation.flashcard"),
    path: "/flashcard",
  },
  {
    icon: "zi-note",
    title: t("navigation.dictionary"),
    path: "/dictionary",
  },
  {
    icon: "zi-clock-1",
    title: t("navigation.history"),
    path: "/history",
  },
];

// Backward-compat alias (static — chỉ dùng nơi không cần reactive)
export const NAVIGATION_MENU_ITEMS = getNavigationMenuItems();
