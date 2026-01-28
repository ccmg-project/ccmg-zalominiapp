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

export interface NavItem {
  key: string;
  label: string;
  icon: IconType;
  activeIcon?: IconType;
}
export const BOTTOM_NAV_ITEMS = [
  {
    key: "home",
    label: "Trang chủ",
    icon: IoHomeOutline,
    activeIcon: IoHomeSharp,
  },
  {
    key: "courses",
    label: "Bài học",
    icon: IoReaderOutline,
    activeIcon: IoReader, 
  },
  {
    key: "exam",
    label: "Kiểm tra",
    icon: PiPencilSimpleLine,
    activeIcon: PiPencilSimpleLineFill, 
  },
  {
    key: "history",
    label: "Tự luận",
    icon: IoDocumentTextOutline,
    activeIcon: IoDocumentText, // Giống icon thứ 4 trong ảnh
  },
  {
    key: "account",
    label: "Tài khoản",
    icon: IoPersonOutline,
    activeIcon: IoPersonSharp,
  },
];

export const BOTTOM_NAV_STYLES = {
  container: {
    backgroundColor: designSystem.colors.bottomNav.background,
    borderTop: `1px solid ${designSystem.colors.bottomNav.border}`,
    boxShadow: designSystem.elevation.bottomNav,
    paddingBottom: "16px",
    paddingTop: "16px",
    zIndex: 50,
  },
  item: {
    fontSize: designSystem.typography.bottomNavLabel.fontSize,
  },
};
