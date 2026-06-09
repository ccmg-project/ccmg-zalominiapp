import React from "react";
import { Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { useParseText } from "@/hooks/useParseText";
import { IQuestion } from "@/types/Exam";
import {
  RiVolumeUpLine,
  RiStopCircleLine,
  RiLoader4Line,
} from "@remixicon/react";

export interface QuestionCardProps {
  content: string;
  questionNumber?: number;
  questionLabel?: string;
  labelClassName?: string;
  rightContent?: React.ReactNode;
  bottomActions?: React.ReactNode;
  question?: IQuestion;
  isActive?: boolean;
  isMuted?: boolean;
  playingState?: string;
  loadingKey?: string | null;
  onTogglePlayItem?: (key: string) => void;
  isPlayingAll?: boolean;
  onTogglePlayAll?: () => void;
}

// Component hiển thị thẻ câu hỏi (nội dung câu hỏi và các chức năng phát âm thanh)
const QuestionCard: React.FC<QuestionCardProps> = React.memo(
  ({
    content,
    questionNumber,
    questionLabel,
    labelClassName,
    rightContent,
    bottomActions,
    question,
    isMuted = false,
    playingState,
    loadingKey,
    onTogglePlayItem,
    isPlayingAll = false,
    onTogglePlayAll,
  }) => {
    const { parseText } = useParseText();

    const isPlaying = playingState === "question";
    const isLoadingAudio = loadingKey === "question";

    // Xác định câu hỏi có file ghi âm hay không
    const hasAudioKey = Boolean(question?.audioKey);
    // Chỉ thực sự phát được audio nếu có file và không bị tắt âm
    const canPlayAudio = hasAudioKey && !isMuted;

    // Kiểm tra xem các đáp án có chứa file âm thanh hay không
    const hasOptionsAudio = React.useMemo(() => {
      if (!question?.optionAudioKeys) return false;
      return Object.values(question.optionAudioKeys).some((val) =>
        Boolean(val),
      );
    }, [question]);

    return (
      <Box className="w-full">
        {/* Header chứa nhãn câu hỏi và nút phát toàn bộ (Play All) */}
        <Box className="flex items-center justify-between mb-2">
          <Box className="flex items-center gap-1.5">
            <Text
              className={labelClassName || "text-lg font-bold"}
              style={{ color: designSystem.colors.text.primary }}
            >
              {questionLabel || `${t("quiz.question")} ${questionNumber}:`}
            </Text>
            {(hasAudioKey || hasOptionsAudio) && onTogglePlayAll && (
              <button
                onClick={!isMuted ? onTogglePlayAll : undefined}
                className={`flex items-center justify-center w-8 h-8 rounded-full active:scale-95 transition-transform cursor-pointer shrink-0 border ${
                  !isMuted
                    ? `shadow-sm ${
                        isPlayingAll
                          ? "bg-amber-100 text-amber-600 border-amber-200 animate-pulse"
                          : "bg-blue-50 text-blue-500 border-blue-100"
                      }`
                    : "invisible transition-none"
                }`}
              >
                {!isMuted &&
                  (isPlayingAll ? (
                    <RiStopCircleLine size={18} />
                  ) : (
                    <RiVolumeUpLine size={18} />
                  ))}
              </button>
            )}
          </Box>
          <Box className="flex items-center gap-2">
            {rightContent && <Box>{rightContent}</Box>}
          </Box>
        </Box>

        {/* Khung nội dung câu hỏi */}
        <Box
          className="bg-white py-6 px-4 mb-4 overflow-y-auto no-scrollbar"
          style={{
            maxHeight: "30vh",
            borderRadius: designSystem.borderRadius.lg,
            boxShadow: designSystem.elevation.md,
          }}
        >
          <Text
            className="text-base font-semibold leading-relaxed flow-root"
            style={{ color: designSystem.colors.text.primary }}
          >
            {parseText(content || "")}

            {hasAudioKey && onTogglePlayItem && (
              <button
                onClick={
                  canPlayAudio ? () => onTogglePlayItem("question") : undefined
                }
                disabled={!canPlayAudio || isLoadingAudio}
                className={`float-right flex items-center justify-center w-8 h-8 rounded-full ml-2 ${
                  canPlayAudio
                    ? `active:scale-95 shadow-sm border ${
                        isPlaying
                          ? "bg-amber-100 text-amber-600 border-amber-200"
                          : "bg-blue-50 text-blue-500 border-blue-100"
                      } ${isLoadingAudio ? "opacity-50 cursor-not-allowed" : ""}`
                    : "invisible transition-none"
                }`}
                title="Nghe câu hỏi"
              >
                {canPlayAudio && (
                  <>
                    {isLoadingAudio ? (
                      <RiLoader4Line size={18} className="animate-spin" />
                    ) : isPlaying ? (
                      <RiStopCircleLine size={18} className="animate-pulse" />
                    ) : (
                      <RiVolumeUpLine size={18} />
                    )}
                  </>
                )}
              </button>
            )}
          </Text>

          {bottomActions && (
            <Box className="flex items-center gap-3 pt-4 mt-2 border-t border-gray-100 flex-wrap justify-end">
              {bottomActions}
            </Box>
          )}
        </Box>
      </Box>
    );
  },
);

export default QuestionCard;
