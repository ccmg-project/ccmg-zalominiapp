import React, { useState, useEffect, useRef } from "react";
import { Box } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { useParseText } from "@/hooks/useParseText";
import {
  RiVolumeUpLine,
  RiStopCircleLine,
  RiLoader4Line,
} from "@remixicon/react";
import { questionApi } from "@/api/questionApi";

export interface AnswerOptionItem {
  key: string; // The unique key for the option (e.g. "A", "B")
  label: string; // The display label (e.g. "A", "B")
  text: string; // The option text
  isCorrect?: boolean; // Whether the option is correct
  className?: string; // Custom container Tailwind classes
  circleClassName?: string; // Custom circle Tailwind classes
  textClassName?: string; // Custom text Tailwind classes
  audioKey?: string; // Optional audio key for S3
}

export interface AnswerOptionsProps {
  options: AnswerOptionItem[];
  selectedAnswer?: string;
  onSelectAnswer?: (optionKey: string) => void;
  disabled?: boolean;
  showResults?: boolean; // If true, evaluates color based on isCorrect
  questionId?: string; // ID của câu hỏi hiện tại để lấy URL âm thanh cho đáp án
  isActive?: boolean; // Slide này có đang hiển thị trên màn hình không
  isMuted?: boolean; // Ẩn toàn bộ nút loa đáp án khi ở chế độ tắt âm thanh
}

const AnswerOptions: React.FC<AnswerOptionsProps> = React.memo(
  ({
    options,
    selectedAnswer,
    onSelectAnswer,
    disabled = false,
    showResults = false,
    questionId,
    isActive = true,
    isMuted = false,
  }) => {
    const { parseText } = useParseText();
    const [playingKey, setPlayingKey] = useState<string | null>(null);
    const [loadingKey, setLoadingKey] = useState<string | null>(null);

    const audioRef = useRef<HTMLAudioElement | null>(null);
    // Cache các đối tượng Audio đã preload sẵn cho từng đáp án của câu hỏi hiện tại
    const cachedOptionAudiosRef = useRef<Record<string, HTMLAudioElement>>({});

    const handleSelect = (optionKey: string) => {
      if (!disabled && onSelectAnswer) {
        onSelectAnswer(optionKey);
      }
    };

    // Tự động tắt audio và dọn cache khi câu hỏi thay đổi (đổi slide)
    useEffect(() => {
      // Dọn cache Audio objects cũ trước
      Object.values(cachedOptionAudiosRef.current).forEach((a) => a.pause());
      cachedOptionAudiosRef.current = {};
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setPlayingKey(null);
      setLoadingKey(null);
    }, [questionId]);

    // Prefetch ngầm Audio objects (preload=auto) khi slide trở thành active
    // Mục đích: Khi user click nút play, file audio đã được tải sẵn → phát tức thì (giống QuestionCard)
    useEffect(() => {
      if (!isActive || !questionId) return;

      // Chỉ prefetch nếu có đáp án có audio
      const hasAudioOptions = options.some((opt) => opt.audioKey);
      if (!hasAudioOptions) return;

      // Bỏ qua nếu tất cả Audio object đã được cache rồi
      const allCached = options
        .filter((opt) => opt.audioKey)
        .every((opt) => !!cachedOptionAudiosRef.current[opt.key]);
      if (allCached) return;

      // Gọi API ngầm không block UI
      questionApi
        .getById(questionId)
        .then((detail) => {
          if (detail?.options) {
            detail.options.forEach((opt: any) => {
              if (
                opt.audioPresignedUrl &&
                !cachedOptionAudiosRef.current[opt.key]
              ) {
                // Tạo Audio object và preload file ngay lập tức
                const audio = new Audio(opt.audioPresignedUrl);
                audio.preload = "auto";
                cachedOptionAudiosRef.current[opt.key] = audio;
              }
            });
          }
        })
        .catch(() => {});
    }, [isActive, questionId]);

    // Tắt audio ngay lập tức khi user bật chế độ mute giữa chừng
    useEffect(() => {
      if (isMuted && audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        setPlayingKey(null);
      }
    }, [isMuted]);

    // Tắt audio ngay lập tức nếu slide này bị vuốt đi nơi khác
    useEffect(() => {
      if (!isActive) {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0; // Reset về 0
          audioRef.current = null; // Bẻ gãy reference để ngăn chaining
        }
        setPlayingKey(null);
      }
    }, [isActive]);

    // Lắng nghe sự kiện phát âm thanh toàn cục để tự tắt nếu có nguồn khác bắt đầu phát
    useEffect(() => {
      const handleGlobalPlay = (e: Event) => {
        const customEvent = e as CustomEvent;
        const activeAudioId = customEvent.detail?.id;
        // Nếu có nguồn âm thanh khác phát (không phải đáp án hiện tại của câu này)
        if (
          activeAudioId &&
          !activeAudioId.startsWith(`option-${questionId}-`)
        ) {
          if (audioRef.current) {
            audioRef.current.pause();
          }
          setPlayingKey(null);
        }
      };

      window.addEventListener("app-audio-play", handleGlobalPlay);
      return () => {
        window.removeEventListener("app-audio-play", handleGlobalPlay);
      };
    }, [questionId]);

    // Dọn dẹp âm thanh khi component unmount
    useEffect(() => {
      return () => {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }
      };
    }, []);

    const handlePlayOptionAudio = async (
      optionKey: string,
      optionLabel: string,
      e: React.MouseEvent,
    ) => {
      e.stopPropagation(); // ⚠️ CHẶN SỰ KIỆN CHỌN ĐÁP ÁN!
      // Nếu đang phát đáp án này thì dừng lại
      if (playingKey === optionKey) {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        }
        setPlayingKey(null);
        return;
      }

      // Dừng âm thanh đang phát khác (nếu có)
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      let mainAudio = cachedOptionAudiosRef.current[optionKey];

      // Fallback: Nếu prefetch chưa kịp hoàn tất thì gọi API trực tiếp để lấy Main Audio
      if (!mainAudio) {
        if (!questionId) return;
        setLoadingKey(optionKey);
        try {
          const detail = await questionApi.getById(questionId);
          if (detail?.options) {
            detail.options.forEach((opt: any) => {
              if (
                opt.audioPresignedUrl &&
                !cachedOptionAudiosRef.current[opt.key]
              ) {
                const a = new Audio(opt.audioPresignedUrl);
                a.preload = "auto";
                cachedOptionAudiosRef.current[opt.key] = a;
              }
            });
          }
          mainAudio = cachedOptionAudiosRef.current[optionKey];
        } catch (err) {
          console.error("❌ Lỗi khi tải audio đáp án từ API:", err);
        } finally {
          setLoadingKey(null);
        }
      }

      if (!mainAudio) return;

      // --- Logic Audio Chaining (Prefix A,B,C,D -> Main S3) ---
      // Đường dẫn trỏ tới CDN
      const baseUrl = import.meta.env.VITE_S3_STATIC_SOUNDS_URL;
      const prefixUrl = `${baseUrl}/label_${optionLabel.toUpperCase()}.mp3`;
      const prefixAudio = new Audio(prefixUrl);
      prefixAudio.preload = "auto";

      // Gán ref cho audio đang phát hiện tại là prefix
      audioRef.current = prefixAudio;

      // Gửi sự kiện báo hiệu tất cả các nguồn âm thanh khác dừng lại
      window.dispatchEvent(
        new CustomEvent("app-audio-play", {
          detail: { id: `option-${questionId}-${optionKey}` },
        }),
      );

      // Cập nhật UI sang trạng thái playing
      setPlayingKey(optionKey);

      let isMainAudioTriggered = false;

      // Hàm phụ trách phát S3 Audio khi Prefix kết thúc hoặc bị lỗi
      const playMainAudio = () => {
        if (isMainAudioTriggered) return;

        // Bắt buộc audioRef.current phải đang khớp với prefixAudio (chứng tỏ user chưa chuyển câu hay bấm tắt)
        if (audioRef.current === prefixAudio) {
          isMainAudioTriggered = true; // Đánh dấu đã kích hoạt để không bị gọi trùng
          mainAudio.onended = () => setPlayingKey(null);
          mainAudio.onerror = () => {
            delete cachedOptionAudiosRef.current[optionKey];
            setPlayingKey(null);
          };
          audioRef.current = mainAudio;
          mainAudio.currentTime = 0; // Luôn reset về giây 0 trước khi phát
          mainAudio.play().catch((err) => {
            console.error("iOS có thể chặn chuỗi audio (Autoplay Block):", err);
            setPlayingKey(null);
          });
        }
      };

      // Kích hoạt sớm (Overlap 0.2s) để ăn bớt khoảng lặng giữa 2 audio
      prefixAudio.ontimeupdate = () => {
        if (
          prefixAudio.duration > 0 &&
          prefixAudio.duration - prefixAudio.currentTime <= 0.2
        ) {
          playMainAudio();
        }
      };

      // Vẫn giữ onended làm fallback an toàn (phòng trường hợp timeupdate bị skip)
      prefixAudio.onended = playMainAudio;

      // Nếu không tìm thấy file A.mp3 (hoặc chưa chuẩn bị), tự động skip và phát thẳng S3 Audio
      prefixAudio.onerror = playMainAudio;

      prefixAudio.play().catch(() => {
        // Trình duyệt chặn prefix, nhảy sang main luôn
        playMainAudio();
      });
    };

    return (
      <Box className="space-y-4 pb-4 mt-2 w-full">
        {options.map((opt) => {
          const isSelected = selectedAnswer === opt.key;

          // Default Unselected style
          let bgColor: string = designSystem.colors.brand.answer.unselectedBg;
          let borderColor: string =
            designSystem.colors.brand.answer.unselectedBorder;
          let textColor: string = designSystem.colors.text.primary;
          let iconText: string = opt.label;
          let iconBgColor: string =
            designSystem.colors.brand.answer.unselectedCircle;
          let iconTextColor: string = designSystem.colors.brand.primary;

          if (showResults) {
            if (opt.isCorrect) {
              // Correct answer always highlights green
              bgColor = "#F0FDF4"; // green-50
              borderColor = "#22C55E"; // green-500
              textColor = "#15803D"; // green-700
              iconBgColor = "#22C55E";
              iconTextColor = "white";
              iconText = "✓";
            } else if (isSelected && !opt.isCorrect) {
              // User selected this wrong answer
              bgColor = "#FEF2F2"; // red-50
              borderColor = "#EF4444"; // red-500
              textColor = "#B91C1C"; // red-700
              iconBgColor = "#EF4444";
              iconTextColor = "white";
              iconText = "✕";
            }
          } else if (isSelected) {
            // Standard selection style when results are hidden
            bgColor = designSystem.colors.brand.answer.selectedBg;
            borderColor = designSystem.colors.brand.answer.selectedBorder;
            textColor = designSystem.colors.brand.answer.selectedText;
            iconBgColor = designSystem.colors.brand.answer.selectedCircle;
            iconTextColor = "white";
          }

          const hasCustomStyles = !!(
            opt.className ||
            opt.circleClassName ||
            opt.textClassName
          );

          const appliedContainerStyle = hasCustomStyles
            ? { minHeight: "60px" }
            : {
                backgroundColor: bgColor,
                borderColor: borderColor,
                minHeight: "60px",
              };

          const appliedCircleStyle = hasCustomStyles
            ? {}
            : { backgroundColor: iconBgColor, color: iconTextColor };

          const appliedTextStyle = hasCustomStyles ? {} : { color: textColor };

          const defaultContainerClasses = `w-full text-left outline-none focus:outline-none flex flex-row items-center p-3 rounded-2xl shadow-sm border relative transition-all duration-200 ease-in-out ${
            disabled ? "cursor-default opacity-90" : "cursor-pointer"
          } ${opt.audioKey ? "pr-12" : ""}`;

          const containerClasses = hasCustomStyles
            ? `w-full text-left outline-none focus:outline-none flex flex-row items-center p-3 relative transition-all duration-200 ease-in-out ${opt.className || ""} ${opt.audioKey ? "pr-12" : ""}`
            : defaultContainerClasses;

          const defaultCircleClasses =
            "w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold mr-4 flex-shrink-0 transition-all duration-200 ease-in-out";
          const circleClasses = hasCustomStyles
            ? `flex items-center justify-center mr-4 flex-shrink-0 transition-all duration-200 ease-in-out ${opt.circleClassName || ""}`
            : defaultCircleClasses;

          const defaultTextClasses = "text-base flex-1 font-semibold";
          const textClasses = hasCustomStyles
            ? `flex-1 ${opt.textClassName || ""}`
            : defaultTextClasses;

          return (
            <button
              key={opt.key}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                handleSelect(opt.key);
              }}
              className={containerClasses}
              style={appliedContainerStyle}
            >
              <Box className={circleClasses} style={appliedCircleStyle}>
                {iconText}
              </Box>
              <Box className={textClasses} style={appliedTextStyle}>
                {parseText(opt.text)}
              </Box>

              {opt.audioKey && (
                <Box
                  onClick={!isMuted ? (e) => handlePlayOptionAudio(opt.key, opt.label, e) : undefined}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center z-10 ${
                    !isMuted
                      ? `border transition-all active:scale-90 shadow-sm ${
                          playingKey === opt.key
                            ? "bg-amber-100 text-amber-600 border-amber-200"
                            : "bg-blue-50 text-blue-500 border-blue-100"
                        } ${loadingKey === opt.key ? "opacity-60" : ""}`
                      : "invisible transition-none"
                  }`}
                >
                  {!isMuted && (
                    <>
                      {loadingKey === opt.key ? (
                        <RiLoader4Line size={16} className="animate-spin" />
                      ) : playingKey === opt.key ? (
                        <RiStopCircleLine size={16} className="animate-pulse" />
                      ) : (
                        <RiVolumeUpLine size={16} />
                      )}
                    </>
                  )}
                </Box>
              )}
            </button>
          );
        })}
      </Box>
    );
  },
);

export default AnswerOptions;
