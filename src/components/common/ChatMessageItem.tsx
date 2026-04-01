import React from "react";
import { Box, Text } from "zmp-ui";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ChatMessage } from "@/types/Chat";
import { designSystem } from "@/constants/designSystem";
import chatbotLogo from "@/assets/images/logo_chatbot_ccmg_icon_v2.png";

interface ChatMessageItemProps {
  msg: ChatMessage;
}

/**
 * Chuẩn hoá raw response để ReactMarkdown xuống dòng đúng.
 * - Thêm 2 dòng trống trước mỗi dòng bắt đầu bằng 📌 (để tạo paragraph mới)
 * - Giữ nguyên blockquote (> ...)
 */
function normalizeContent(content: string): string {
  return content
    // Đảm bảo mỗi 📌 bắt đầu trên dòng mới (tách khỏi dòng trước)
    .replace(/([^\n])(📌)/g, "$1\n\n$2")
    // Đảm bảo > blockquote luôn có dòng trống phía trước
    .replace(/([^\n])\n(>)/g, "$1\n\n$2")
    // Các mục a. b. c. d. trong blockquote → xuống dòng (thêm 2 space trước \n)
    .replace(/(> [a-zđ]\. [^\n]+)\n(> [a-zđ]\.)/gi, "$1  \n$2");
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ msg }) => {
  const isAssistant = msg.role === "assistant";

  return (
    <Box
      className={`max-w-[90%] p-3 mb-2 rounded-[16px] animate-reveal-vertical ${
        isAssistant
          ? "self-start rounded-tl-sm px-4"
          : "self-end rounded-tr-sm px-4"
      }`}
      style={{
        backgroundColor: isAssistant
          ? designSystem.colors.background.primary
          : designSystem.colors.brand.blue,
        color: isAssistant
          ? designSystem.colors.brand.primary
          : designSystem.colors.text.white,
        boxShadow: isAssistant ? designSystem.elevation.sm : "none",
      }}
    >
      <Box className="flex flex-col gap-1">
        {isAssistant && (
          <Box className="flex items-center gap-1 mb-1">
            <img
              src={chatbotLogo}
              alt="AI"
              className="w-4 h-4 rounded-full object-cover"
            />
            <Text
              className="font-semibold text-xs tracking-wide"
              style={{ color: designSystem.colors.brand.secondary }}
            >
              Assistant
            </Text>
          </Box>
        )}

        <Box className="text-[15px] leading-relaxed break-words markdown-body">
          {isAssistant ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {normalizeContent(msg.content)}
            </ReactMarkdown>
          ) : (
            <Text style={{ color: designSystem.colors.text.white }}>
              {msg.content}
            </Text>
          )}
        </Box>
      </Box>

      <style>{`
        .markdown-body p { margin-bottom: 0.5em; }
        .markdown-body p:last-child { margin-bottom: 0; }
        .markdown-body strong { font-weight: 600; color: ${designSystem.colors.brand.blue}; }
        .markdown-body hr { border-color: ${designSystem.colors.gray[200]}; margin: 8px 0; }
        .markdown-body blockquote {
          border-left: 3px solid ${designSystem.colors.brand.interactive};
          padding: 8px 10px;
          margin: 6px 0;
          color: ${designSystem.colors.gray[600]};
          background: ${designSystem.colors.background.tertiary};
          border-radius: ${designSystem.borderRadius.sm};
        }
        .markdown-body blockquote p { margin-bottom: 0.3em; }
        .markdown-body blockquote p:last-child { margin-bottom: 0; }
        .markdown-body ul { list-style-type: disc; padding-left: 20px; }
        .markdown-body ol { list-style-type: decimal; padding-left: 20px; }
        .markdown-body li { margin-bottom: 4px; border: none; }
      `}</style>
    </Box>
  );
};
