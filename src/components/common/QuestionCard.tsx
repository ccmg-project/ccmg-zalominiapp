import React, { useState, useEffect, useRef } from "react";
import { Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { useParseText } from "@/hooks/useParseText";
import { IQuestion } from "@/types/Exam";
import { AskAIButton } from "./AskAIButton";
import { RiVolumeUpLine, RiStopCircleLine } from "@remixicon/react";

export interface QuestionCardProps {
  content: string;
  questionNumber?: number;
  questionLabel?: string;
  labelClassName?: string;
  rightContent?: React.ReactNode;
  bottomActions?: React.ReactNode;
  question?: IQuestion;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  content,
  questionNumber,
  questionLabel,
  labelClassName,
  rightContent,
  bottomActions,
  question,
}) => {
  const { parseText } = useParseText();
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Clear/Pause audio khi component bị unmount hoặc người dùng vuốt sang câu hỏi khác
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [question?.id]);

  const handleToggleAudio = () => {
    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
    } else {
      // Nếu question?.audioUrl không có, sử dụng 1 file MP3 demo để test thử (âm thanh tiếng ngựa hí của W3Schools)
      const url =
        question?.audioUrl || "https://www.w3schools.com/html/horse.mp3";

      if (!audioRef.current || audioRef.current.src !== url) {
        audioRef.current = new Audio(url);
        // Khi đọc xong thì tự động tắt trạng thái playing
        audioRef.current.onended = () => setIsPlaying(false);
      }

      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <Box className="w-full">
      {/* Header containing Question Label & Audio Toggle */}
      <Box className="flex items-center justify-between mb-2">
        <Text
          className={labelClassName || "text-lg font-bold"}
          style={{ color: designSystem.colors.text.primary }}
        >
          {questionLabel || `${t("quiz.question")} ${questionNumber}:`}
        </Text>
        <Box className="flex items-center gap-2">
          {rightContent && <Box>{rightContent}</Box>}
        </Box>
      </Box>

      {/* Question Card */}
      <Box
        className="bg-white p-6 mb-4 overflow-y-auto no-scrollbar"
        style={{
          maxHeight: "30vh",
          borderRadius: designSystem.borderRadius.lg,
          boxShadow: designSystem.elevation.md,
        }}
      >
        <Text
          className="text-base font-semibold leading-relaxed"
          style={{ color: designSystem.colors.text.primary }}
        >
          {parseText(content || "")}
        </Text>

        {(question || bottomActions) && (
          <Box className="flex items-center gap-3 pt-4 mt-2 border-t border-gray-100 flex-wrap justify-between">
            <Box>
              {/* Nút bật/tắt đọc Audio */}
              <button
                onClick={handleToggleAudio}
                className={`flex items-center justify-center w-8 h-8 rounded-full transition-all active:scale-95 shadow-sm border ${
                  isPlaying
                    ? "bg-amber-100 text-amber-600 border-amber-200"
                    : "bg-blue-50 text-blue-500 border-blue-100"
                }`}
                title="Nghe câu hỏi"
              >
                {isPlaying ? (
                  <RiStopCircleLine size={18} className="animate-pulse" />
                ) : (
                  <RiVolumeUpLine size={18} />
                )}
              </button>
            </Box>
            {bottomActions}
            {/* {question && <AskAIButton question={question} />} */}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default QuestionCard;
