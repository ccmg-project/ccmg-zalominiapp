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
  let formatted = text;
  
  // Đảm bảo ngắt blockquote: thêm \n\n trước các tiêu đề chính để parser không gộp nhầm
  formatted = formatted.replace(
    /\n(?=\*\*(Giải thích|Tại sao các đáp án khác sai|Căn cứ pháp lý|Đáp án đúng|Trả lời ngắn gọn|Chi tiết phân tích))/g,
    "\n\n"
  );
  
  // Chèn 2 dấu cách vào cuối mỗi dòng đơn để React Markdown hiểu là soft break
  formatted = formatted.replace(/([^ \n])[ \t]*\n(?!\n)/g, "$1  \n");
  return formatted;
};

const CollapsibleBlockquote = ({ children }: any) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Box className="markdown-blockquote my-2">
      <Box 
        className="flex items-center gap-1.5 cursor-pointer w-fit px-3 py-1.5 rounded-full transition-all active:scale-95 shadow-sm" 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          border: `1px solid ${designSystem.colors.brand.interactive}40`,
          backgroundColor: `${designSystem.colors.brand.interactive}15` 
        }}
      >
        <span style={{ 
          fontSize: '11px', 
          color: designSystem.colors.brand.interactive, 
          transition: 'transform 0.2s', 
          transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)', 
          display: 'inline-block' 
        }}>
          ▶
        </span>
        <Text className="text-[12px] font-bold" style={{ color: designSystem.colors.brand.interactive }}>
          {isOpen ? 'Thu gọn luật cơ sở' : 'Xem chi tiết luật cơ sở'}
        </Text>
      </Box>
      {isOpen && (
        <blockquote className="mt-2 animate-reveal-vertical text-[14px]" style={{ 
          borderLeft: `4px solid ${designSystem.colors.brand.interactive}`, 
          paddingLeft: '12px', 
          color: designSystem.colors.gray[700],
          backgroundColor: designSystem.colors.background.tertiary,
          padding: '10px 12px',
          borderRadius: designSystem.borderRadius.sm
        }}>
          {children}
        </blockquote>
      )}
    </Box>
  );
};

const SourcePanel = ({ sources }: { sources: any[] }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Box className="mt-3 relative">
      <Box 
        className="flex items-center gap-1.5 cursor-pointer w-fit px-3 py-1.5 rounded-full transition-all active:scale-95 shadow-sm" 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          border: `1px solid ${designSystem.colors.gray[300]}`,
          backgroundColor: designSystem.colors.background.primary 
        }}
      >
        <span style={{ 
          fontSize: '11px', 
          color: designSystem.colors.gray[600], 
          transition: 'transform 0.2s', 
          transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)', 
          display: 'inline-block' 
        }}>▶</span>
        <Text className="text-[12px] font-semibold" style={{ color: designSystem.colors.gray[600] }}>
          Nguồn tham khảo ({sources.length})
        </Text>
      </Box>
      
      {isOpen && (
        <Box className="mt-2 flex flex-col gap-2 p-3 rounded-xl animate-reveal-vertical" style={{ backgroundColor: designSystem.colors.gray[50], border: `1px solid ${designSystem.colors.gray[200]}` }}>
          {sources.map((src, idx) => (
            <Box key={src.id || idx} className="pb-3 mb-2" style={{ borderBottom: idx < sources.length - 1 ? `1px solid ${designSystem.colors.gray[200]}` : 'none' }}>
              <Text className="text-[13px] font-bold" style={{ color: designSystem.colors.brand.primary }}>
                {src.metadata?.exact_citation ?? src.id}
              </Text>
              {src.metadata?.law_title && (
                <Text className="text-[12px] font-medium mb-1" style={{ color: designSystem.colors.brand.secondary }}>
                  {src.metadata.law_title}
                </Text>
              )}
              <Text className="text-[12px] leading-relaxed" style={{ color: designSystem.colors.gray[600] }}>
                {src.content?.slice(0, 200)}{src.content?.length > 200 ? '...' : ''}
              </Text>
              {typeof src.score === 'number' && (
                <Text className="text-[10px] italic mt-1" style={{ color: designSystem.colors.gray[400] }}>
                  Điểm phù hợp: {src.score.toFixed(2)}
                </Text>
              )}
            </Box>
          ))}
        </Box>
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

        {isAssistant && msg.sources && msg.sources.length > 0 && (
          <SourcePanel sources={msg.sources} />
        )}
      </Box>

      <style>{`
        .markdown-body p { margin-bottom: 0.5em; white-space: pre-wrap; }
        .markdown-body p:last-child { margin-bottom: 0; }
        .markdown-body strong { font-weight: 600; color: ${designSystem.colors.brand.blue}; }
        .markdown-body ul { list-style-type: disc; padding-left: 20px; }
        .markdown-body ol { list-style-type: decimal; padding-left: 20px; }
        .markdown-body li { margin-bottom: 4px; border: none; }
      `}</style>
    </Box>
  );
};
