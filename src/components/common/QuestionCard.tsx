import React, { useState, useEffect, useRef } from "react";
import { Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { useParseText } from "@/hooks/useParseText";
import { IQuestion } from "@/types/Exam";
// import { AskAIButton } from "./AskAIButton";
import {
  RiVolumeUpLine,
  RiStopCircleLine,
  RiLoader4Line,
} from "@remixicon/react";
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
  isMuted?: boolean; // Ẩn toàn bộ icon loa khi ở chế độ tắt âm thanh
}

const QuestionCard: React.FC<QuestionCardProps> = React.memo(
  ({
    content,
    questionNumber,
    questionLabel,
    labelClassName,
    rightContent,
    bottomActions,
    question,
    isActive = true, // Mặc định là true nếu không truyền
    isMuted = false,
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
    // Mục đích: Tránh việc gọi API dồn dập khi vuốt nhanh qua các câu hỏi (Debounce 400ms)
    useEffect(() => {
      if (!question?.id || !question?.audioKey || !isActive) return;

      // Đợi 400ms xem người dùng có thực sự dừng lại đọc câu hỏi này không
      const timer = setTimeout(() => {
        questionApi.getById(question.id).then((detail) => {
          if (detail?.audioPresignedUrl) {
            cachedAudioUrlRef.current = detail.audioPresignedUrl;

            // Khởi tạo đối tượng Audio và bắt đầu preload (tải trước) về bộ nhớ đệm
            const audio = new Audio(detail.audioPresignedUrl);
            audio.preload = "auto"; // Trình duyệt tải trước file âm thanh ngay lập tức
            audio.onended = () => setIsPlaying(false);
            audio.onerror = () => {
              // Tự phục hồi: Nếu URL hết hạn hoặc lỗi mạng, xóa cache để lần bấm sau sẽ tải lại URL mới
              cachedAudioUrlRef.current = null;
              audioRef.current = null;
            };
            audioRef.current = audio;
          }
        });
      }, 400);

      // Hủy bỏ tải nếu người dùng vuốt sang câu khác trước 400ms
      return () => clearTimeout(timer);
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

    // Lắng nghe sự kiện phát âm thanh toàn cục để tự tắt nếu có nguồn khác bắt đầu phát
    useEffect(() => {
      const handleGlobalPlay = (e: Event) => {
        const customEvent = e as CustomEvent;
        const activeAudioId = customEvent.detail?.id;
        // Nếu có nguồn âm thanh khác phát (không phải câu hỏi hiện tại này)
        if (activeAudioId && activeAudioId !== `question-${question?.id}`) {
          if (audioRef.current) {
            audioRef.current.pause();
          }
          setIsPlaying(false);
        }
      };

      window.addEventListener("app-audio-play", handleGlobalPlay);
      return () => {
        window.removeEventListener("app-audio-play", handleGlobalPlay);
      };
    }, [question?.id]);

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

      let audio = audioRef.current;

      // Trường hợp prefetch chưa kịp hoàn tất hoặc có lỗi mạng
      if (!audio) {
        if (!question?.id) return;
        setIsLoadingAudio(true);
        const detail = await questionApi.getById(question.id);
        setIsLoadingAudio(false);

        const url = detail?.audioPresignedUrl || null;
        if (!url) return;
        cachedAudioUrlRef.current = url;

        audio = new Audio(url);
        audio.preload = "auto";
        audio.onended = () => setIsPlaying(false);
        audio.onerror = () => {
          // Tự phục hồi: Nếu URL hết hạn hoặc lỗi mạng, xóa cache để lần bấm sau tải lại
          cachedAudioUrlRef.current = null;
          audioRef.current = null;
        };
        audioRef.current = audio;
      }

      // Gửi sự kiện báo hiệu tất cả các nguồn âm thanh khác dừng lại
      window.dispatchEvent(
        new CustomEvent("app-audio-play", {
          detail: { id: `question-${question?.id}` },
        }),
      );

      audio.play();
      setIsPlaying(true);
    };

    // Dừng audio ngay lập tức khi user bật chế độ mute giữa chừng
    useEffect(() => {
      if (isMuted && audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    }, [isMuted]);

    // Xác định câu hỏi có file ghi âm hay không
    const hasAudioKey = Boolean(question?.audioKey);
    // Chỉ thực sự phát được audio nếu có file và không bị tắt âm
    const canPlayAudio = hasAudioKey && !isMuted;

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
            {/* Luôn giữ button trong DOM nếu có file audio để giữ chiều cao ổn định, ẩn đi bằng class invisible khi tắt tiếng */}
            {hasAudioKey && (
              <button
                onClick={canPlayAudio ? handleToggleAudio : undefined}
                disabled={!canPlayAudio || isLoadingAudio}
                className={`float-right flex items-center justify-center w-8 h-8 rounded-full ml-2 ${
                  canPlayAudio
                    ? `transition-all active:scale-95 shadow-sm border ${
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
