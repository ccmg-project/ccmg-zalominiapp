import React, { useState, useEffect, useRef } from "react";
import { Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { useParseText } from "@/hooks/useParseText";
import { IQuestion } from "@/types/Exam";
import { AskAIButton } from "./AskAIButton";
import { RiVolumeUpLine, RiStopCircleLine, RiLoader4Line } from "@remixicon/react";
import { questionApi } from "@/api/questionApi";

export interface QuestionCardProps {
  content: string;
  questionNumber?: number;
  questionLabel?: string;
  labelClassName?: string;
  rightContent?: React.ReactNode;
  bottomActions?: React.ReactNode;
  question?: IQuestion;
  isActive?: boolean; // Prop mới để biết câu hỏi này có đang hiển thị thực tế trên màn hình hay không
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  content,
  questionNumber,
  questionLabel,
  labelClassName,
  rightContent,
  bottomActions,
  question,
  isActive = true, // Mặc định là true nếu không truyền
}) => {
  const { parseText } = useParseText();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Cache presigned URL để không phải gọi API lại mỗi lần bấm nút
  const cachedAudioUrlRef = useRef<string | null>(null);

  // Clear/Pause audio và xóa cache khi chuyển sang câu hỏi khác
  useEffect(() => {
    cachedAudioUrlRef.current = null;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [question?.id]);

  // Prefetch presigned URL ngầm CHỈ khi câu hỏi này thực sự đang hiển thị trên màn hình
  // Mục đích: Tránh việc 40 câu hỏi gọi API đồng thời gây sập server (DDoS)
  useEffect(() => {
    if (!question?.id || !question?.audioKey || !isActive) return;
    questionApi.getById(question.id).then((detail) => {
      if (detail?.audioPresignedUrl) {
        cachedAudioUrlRef.current = detail.audioPresignedUrl;
      }
    });
  }, [question?.id, question?.audioKey, isActive]);

  // Tắt audio và dừng trạng thái phát ngay lập tức nếu slide này bị vuốt đi nơi khác
  useEffect(() => {
    if (!isActive) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
    }
  }, [isActive]);

  // Lấy presigned URL từ API rồi phát audio, cache URL lại để dùng cho lần bấm tiếp theo
  const handleToggleAudio = async () => {
    // Chặn click khi đang load để tránh gọi API trùng lặp
    if (isLoadingAudio) return;

    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
      return;
    }

    let url = cachedAudioUrlRef.current;

    // Nếu chưa có URL trong cache thì gọi API lấy presigned URL
    if (!url) {
      if (!question?.id) return;
      setIsLoadingAudio(true);
      const detail = await questionApi.getById(question.id);
      setIsLoadingAudio(false);

      url = detail?.audioPresignedUrl || null;
      if (!url) return;
      cachedAudioUrlRef.current = url;
    }

    if (!audioRef.current || audioRef.current.src !== url) {
      audioRef.current = new Audio(url);
      // Khi đọc xong thì tự động tắt trạng thái playing
      audioRef.current.onended = () => setIsPlaying(false);
    }

    audioRef.current.play();
    setIsPlaying(true);
  };

  // Chỉ hiển thị nút audio nếu câu hỏi có audioKey (có file audio trên S3)
  const hasAudio = Boolean(question?.audioKey);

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
              {hasAudio && (
                <button
                  onClick={handleToggleAudio}
                  disabled={isLoadingAudio}
                  className={`flex items-center justify-center w-8 h-8 rounded-full transition-all active:scale-95 shadow-sm border ${
                    isPlaying
                      ? "bg-amber-100 text-amber-600 border-amber-200"
                      : "bg-blue-50 text-blue-500 border-blue-100"
                  } ${isLoadingAudio ? "opacity-50 cursor-not-allowed" : ""}`}
                  title="Nghe câu hỏi"
                >
                  {isLoadingAudio ? (
                    <RiLoader4Line size={18} className="animate-spin" />
                  ) : isPlaying ? (
                    <RiStopCircleLine size={18} className="animate-pulse" />
                  ) : (
                    <RiVolumeUpLine size={18} />
                  )}
                </button>
              )}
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
