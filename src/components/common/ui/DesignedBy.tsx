import React from "react";
import { Box, Text } from "zmp-ui";

import { designSystem } from "@/constants/designSystem";

/**
 * Component hiển thị thông tin thương hiệu ở cuối trang.
 * Chỉ xuất hiện khi người dùng cuộn xuống dưới cùng của nội dung.
 */
const DesignedBy: React.FC<{className?: string}> = ({className}) => {
  return (
    <Box className={"py-10 flex justify-center items-center opacity-40 select-none pointer-events-none" + className}>
      <Text
        style={{
          fontSize: "9px",
          textTransform: "uppercase",
          letterSpacing: "0.2em",
          color: "#888",
        }}
      >
        powered by{" "}
        <span
          style={{
            fontWeight: "900",
            color: designSystem.colors.brand.blue,
          }}
        >
          Automationland.vn
        </span>
      </Text>
    </Box>
  );
};

export default DesignedBy;
