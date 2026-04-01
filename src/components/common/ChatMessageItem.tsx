import React, { useState } from "react";
import { Box, Text } from "zmp-ui";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ChatMessage } from "@/types/Chat";
import { designSystem } from "@/constants/designSystem";
import chatbotLogo from "@/assets/images/logo_chatbot_ccmg_icon_v2.png";

interface ChatMessageItemProps {
  msg: ChatMessage;
}

const format_md = (text: string) => {
  if (!text) return "";
  // Dùng regex chèn 2 dấu cách trước mỗi \n -> markdown render đúng line break
  return text.replace(/[ \t]*\n/g, "  \n");
};

const CollapsibleBlockquote = ({ children }: any) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Box className="markdown-blockquote my-2">
      <Box 
        className="flex items-center gap-1.5 cursor-pointer w-fit px-2 py-1 rounded transition-all active:scale-95" 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          border: `1px solid ${designSystem.colors.brand.interactive}40`,
          backgroundColor: `${designSystem.colors.brand.interactive}10` 
        }}
      >
        <span style={{ 
          fontSize: '10px', 
          color: designSystem.colors.brand.interactive, 
          transition: 'transform 0.2s', 
          transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)', 
          display: 'inline-block' 
        }}>
          ▶
        </span>
        <Text className="text-[13px] font-medium" style={{ color: designSystem.colors.brand.interactive }}>
          {isOpen ? 'Thu gọn cơ sở pháp lý' : 'Xem chi tiết cơ sở pháp lý'}
        </Text>
      </Box>
      {isOpen && (
        <blockquote className="mt-2 animate-reveal-vertical" style={{ 
          borderLeft: `3px solid ${designSystem.colors.brand.interactive}`, 
          paddingLeft: '10px', 
          color: designSystem.colors.gray[600],
          backgroundColor: designSystem.colors.background.tertiary,
          padding: '8px 10px',
          borderRadius: designSystem.borderRadius.sm
        }}>
          {children}
        </blockquote>
      )}
    </Box>
  );
};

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
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              components={{
                blockquote: CollapsibleBlockquote
              }}
            >
              {format_md(msg.content)}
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
        .markdown-body ul { list-style-type: disc; padding-left: 20px; }
        .markdown-body ol { list-style-type: decimal; padding-left: 20px; }
        .markdown-body li { margin-bottom: 4px; border: none; }
      `}</style>
    </Box>
  );
};
