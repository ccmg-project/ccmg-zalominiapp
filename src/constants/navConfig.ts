import { designSystem } from "./designSystem";

import { t } from "@/i18n/index";
import {
  RemixiconComponentType,
  RiHome4Line,
  RiBookOpenLine,
  RiFileTextLine,
  RiUserLine,
  RiEdit2Line,
  RiHome4Fill,
  RiBookOpenFill,
  RiEdit2Fill,
  RiFileTextFill,
  RiUserFill,
} from "@remixicon/react";

export interface NavItem {
  key: string;
  label: string;
  icon: RemixiconComponentType;
  activeIcon?: RemixiconComponentType;
}

export const BOTTOM_NAV_HEIGHT = 50;

// Function to get nav items with current language
export const getBottomNavItems = (): NavItem[] => [
  {
    key: "home",
    label: t("navigation.home"),
    icon: RiHome4Line,
    activeIcon: RiHome4Fill,
  },
  {
    key: "courses",
    label: t("navigation.courses"),
    icon: RiBookOpenLine,
    activeIcon: RiBookOpenFill,
  },
  {
    key: "exam",
    label: t("navigation.exam"),
    icon: RiEdit2Line,
    activeIcon: RiEdit2Fill,
  },
  {
    key: "essay",
    label: t("navigation.essay"),
    icon: RiFileTextLine,
    activeIcon: RiFileTextFill,
  },
  {
    key: "account",
    label: t("navigation.account"),
    icon: RiUserLine,
    activeIcon: RiUserFill,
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
  "/practice",
  "/essay/",
  "/registration",
];

/**
 * Determines if the BottomNav should be visible for a given pathname.
 * @param pathname - The current route pathname
 * @returns true if BottomNav should be visible
 */
export const shouldShowBottomNav = (pathname: string): boolean => {
  return !NO_BOTTOM_NAV_ROUTES.some((route) => pathname.includes(route));
};
