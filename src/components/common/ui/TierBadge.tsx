import React from "react";
import Bronze1Image from "@/assets/images/1.png";
import Bronze2Image from "@/assets/images/2.png";
import Bronze3Image from "@/assets/images/3.png";

import Silver1Image from "@/assets/images/4.png";
import Silver2Image from "@/assets/images/5.png";
import Silver3Image from "@/assets/images/6.png";

import Gold1Image from "@/assets/images/7.png";
import Gold2Image from "@/assets/images/8.png";
import Gold3Image from "@/assets/images/9.png";

import Platinum1Image from "@/assets/images/13.png";
import Platinum2Image from "@/assets/images/14.png";
import Platinum3Image from "@/assets/images/15.png";

import Diamond1Image from "@/assets/images/25.png";
import Diamond2Image from "@/assets/images/26.png";
import Diamond3Image from "@/assets/images/27.png";

import Master1Image from "@/assets/images/31.png";
import Master2Image from "@/assets/images/32.png";
import Master3Image from "@/assets/images/33.png";

import LegendImage from "@/assets/images/36.png";

interface TierBadgeProps {
  tierName: string;
  size?: number;
  className?: string;
}

// Hợp phần hiển thị ảnh huy hiệu cụ thể của từng cấp bậc và phân bậc (I, II, III)
export const TierBadge: React.FC<TierBadgeProps> = ({
  tierName,
  size = 64,
  className = "",
}) => {
  // Lấy ảnh huy hiệu tương ứng với tên cấp bậc cụ thể
  const getBadgeImage = (name: string) => {
    const cleanName = name.trim();
    switch (cleanName) {
      case "Đồng I":
        return Bronze1Image;
      case "Đồng II":
        return Bronze2Image;
      case "Đồng III":
        return Bronze3Image;
      case "Bạc I":
        return Silver1Image;
      case "Bạc II":
        return Silver2Image;
      case "Bạc III":
        return Silver3Image;
      case "Vàng I":
        return Gold1Image;
      case "Vàng II":
        return Gold2Image;
      case "Vàng III":
        return Gold3Image;
      case "Bạch Kim I":
        return Platinum1Image;
      case "Bạch Kim II":
        return Platinum2Image;
      case "Bạch Kim III":
        return Platinum3Image;
      case "Kim Cương I":
        return Diamond1Image;
      case "Kim Cương II":
        return Diamond2Image;
      case "Kim Cương III":
        return Diamond3Image;
      case "Cao Thủ I":
        return Master1Image;
      case "Cao Thủ II":
        return Master2Image;
      case "Cao Thủ III":
        return Master3Image;
      case "Huyền Thoại":
        return LegendImage;
      default:
        // Đề phòng trường hợp chuỗi không khớp hoàn toàn
        if (cleanName.startsWith("Đồng")) return Bronze1Image;
        if (cleanName.startsWith("Bạc")) return Silver1Image;
        if (cleanName.startsWith("Vàng")) return Gold1Image;
        if (cleanName.startsWith("Bạch Kim")) return Platinum1Image;
        if (cleanName.startsWith("Kim Cương")) return Diamond1Image;
        if (cleanName.startsWith("Cao Thủ")) return Master1Image;
        return LegendImage;
    }
  };

  const imageSrc = getBadgeImage(tierName);

  return (
    <img
      src={imageSrc}
      width={size}
      height={size}
      className={className}
      alt={tierName}
    />
  );
};
