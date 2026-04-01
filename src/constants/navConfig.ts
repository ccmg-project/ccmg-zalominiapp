import { designSystem } from "./designSystem";
import {
  IoHomeOutline,
  IoHomeSharp,
  IoReaderOutline,
  IoReader,
  IoDocumentTextOutline,
  IoDocumentText,
  IoPersonOutline,
  IoPersonSharp,
} from "react-icons/io5";
import { PiPencilSimpleLine, PiPencilSimpleLineFill } from "react-icons/pi";
import { IconType } from "react-icons";

import { t } from "@/i18n/index";

export interface NavItem {
  key: string;
  label: string;
  icon: IconType;
  activeIcon?: IconType;
}

export const BOTTOM_NAV_HEIGHT = 50;

// Function to get nav items with current language
export const getBottomNavItems = (): NavItem[] => [
  {
    key: "home",
    label: t("navigation.home"),
    icon: IoHomeOutline,
    activeIcon: IoHomeSharp,
  },
  {
    key: "courses",
    label: t("navigation.courses"),
    icon: IoReaderOutline,
    activeIcon: IoReader,
  },
  {
    key: "exam",
    label: t("navigation.exam"),
    icon: PiPencilSimpleLine,
    activeIcon: PiPencilSimpleLineFill,
  },
  {
    key: "essay",
    label: t("navigation.essay"),
    icon: IoDocumentTextOutline,
    activeIcon: IoDocumentText,
  },
  {
    key: "account",
    label: t("navigation.account"),
    icon: IoPersonOutline,
    activeIcon: IoPersonSharp,
  },
];

export const BOTTOM_NAV_STYLES = {
  container: {
    backgroundColor: designSystem.colors.bottomNav.background,
    zIndex: 50,
  },
  item: {
    fontSize: "10px",
    whiteSpace: "nowrap" as const,
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
};

/**
 * List of route segments where BottomNav should be hidden.
 * Use simple strings that will be checked with .includes() against the pathname.
 */
export const NO_BOTTOM_NAV_ROUTES = [
  "/quiz",
  "/history/",
  "/dictionary",
  "/info",
  "/wrong-questions/",
  "/bookmarks/",
];

/**
 * Determines if the BottomNav should be visible for a given pathname.
 * @param pathname - The current route pathname
 * @returns true if BottomNav should be visible
 */
export const shouldShowBottomNav = (pathname: string): boolean => {
  return !NO_BOTTOM_NAV_ROUTES.some((route) => pathname.includes(route));
};
