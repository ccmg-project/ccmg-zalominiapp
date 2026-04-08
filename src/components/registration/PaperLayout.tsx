import React from "react";
import { Box } from "zmp-ui";

interface PaperLayoutProps {
  children: React.ReactNode;
}

export const PaperLayout: React.FC<PaperLayoutProps> = ({ children }) => {
  return (
    <Box className="w-full bg-white min-h-screen overflow-auto" id="registration-paper-view">
      <div 
        className="mx-auto bg-white" 
        style={{
          width: "100%",
          minWidth: "600px", // Đảm bảo form đủ dọc ngang không bị vỡ layout
          maxWidth: "800px",
          minHeight: "1120px", 
          padding: "24px 16px",
          fontFamily: "'Times New Roman', Times, serif" 
        }}
      >
        {children}
      </div>
    </Box>
  );
};
