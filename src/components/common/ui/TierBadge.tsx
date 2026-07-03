import React from "react";

import { getBadgeImage } from "@/utils/normalizeTier";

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
