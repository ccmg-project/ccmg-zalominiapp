import { useState, useEffect, useRef } from "react";
import { questionApi } from "@/api/questionApi";

const prefixAudioCache: Record<string, HTMLAudioElement> = {};

// Helper lấy hoặc tạo mới Audio object cho nhãn đáp án để tái sử dụng toàn cục
const getPrefixAudio = (label: string): HTMLAudioElement | null => {
  const baseUrl = import.meta.env.VITE_S3_STATIC_SOUNDS_URL;
  if (!baseUrl) return null;
  const upperLabel = label.toUpperCase();
  if (!prefixAudioCache[upperLabel]) {
    const audio = new Audio(`${baseUrl}/label_${upperLabel}.mp3`);
    audio.preload = "auto";
    prefixAudioCache[upperLabel] = audio;
  }
  return prefixAudioCache[upperLabel];
};

export type AudioPlayingState = "idle" | "question" | string; // string is the option key (A, B, C, D...)

interface UseAudioSequenceProps {
  questionId: string | undefined;
  isActive: boolean;
  isMuted: boolean;
  hasQuestionAudio: boolean;
  options: Array<{ key: string; label: string; audioKey?: string }>;
}

// Hook quản lý việc phát âm thanh tuần tự từ câu hỏi sang các đáp án
export const useAudioSequence = ({
  questionId,
  isActive,
  isMuted,
  hasQuestionAudio,
  options,
}: UseAudioSequenceProps) => {
  const [playingState, setPlayingState] = useState<AudioPlayingState>("idle");
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);

  const questionAudioRef = useRef<HTMLAudioElement | null>(null);
  const optionsAudiosRef = useRef<Record<string, HTMLAudioElement>>({});
  const isPlayingAllRef = useRef(false);
  const currentPlayingKeyRef = useRef<AudioPlayingState>("idle");
  const isMutedRef = useRef(isMuted);

  // Tham chiếu tới audio đang phát thực tế hiện tại (bao gồm cả file prefix)
  const currentActiveAudioRef = useRef<HTMLAudioElement | null>(null);

  // Lưu trữ interval để kiểm tra và chuyển tiếp audio gối đầu
  const transitionIntervalRef = useRef<any>(null);

  // Cập nhật ref isMuted để truy cập từ các callback bất đồng bộ
  useEffect(() => {
    isMutedRef.current = isMuted;
    if (isMuted) {
      stopAll();
    }
  }, [isMuted]);

  // Giải phóng bộ nhớ và dừng phát toàn bộ
  const stopAll = () => {
    isPlayingAllRef.current = false;
    setIsPlayingAll(false);
    setPlayingState("idle");
    currentPlayingKeyRef.current = "idle";

    if (transitionIntervalRef.current) {
      clearInterval(transitionIntervalRef.current);
      transitionIntervalRef.current = null;
    }

    if (currentActiveAudioRef.current) {
      currentActiveAudioRef.current.pause();
      currentActiveAudioRef.current.onended = null;
      currentActiveAudioRef.current.onerror = null;
      currentActiveAudioRef.current.currentTime = 0;
      currentActiveAudioRef.current = null;
    }
  };

  const stopAllCurrentPlayback = () => {
    if (transitionIntervalRef.current) {
      clearInterval(transitionIntervalRef.current);
      transitionIntervalRef.current = null;
    }

    if (currentActiveAudioRef.current) {
      currentActiveAudioRef.current.pause();
      currentActiveAudioRef.current.currentTime = 0;
      currentActiveAudioRef.current = null;
    }
  };

  // Hàm chuyển tiếp âm thanh tiếp theo khi kết thúc âm thanh hiện tại
  const handleAudioEnded = (finishedKey: AudioPlayingState) => {
    if (isPlayingAllRef.current) {
      playNextInQueue(finishedKey);
    } else {
      setPlayingState("idle");
      currentPlayingKeyRef.current = "idle";
    }
  };

  // Logic tìm và phát file audio tiếp theo trong hàng đợi
  const playNextInQueue = (currentKey: AudioPlayingState) => {
    if (isMutedRef.current) {
      stopAll();
      return;
    }

    let nextKey: AudioPlayingState = "idle";

    if (currentKey === "question") {
      // Tìm đáp án đầu tiên có chứa âm thanh
      const firstOptWithAudio = options.find((opt) => opt.audioKey);
      if (firstOptWithAudio) {
        nextKey = firstOptWithAudio.key;
      }
    } else {
      // Tìm index của đáp án vừa phát xong
      const currentIndex = options.findIndex((opt) => opt.key === currentKey);
      if (currentIndex !== -1 && currentIndex < options.length - 1) {
        // Tìm đáp án tiếp theo trong danh sách có chứa âm thanh
        const nextOptWithAudio = options
          .slice(currentIndex + 1)
          .find((opt) => opt.audioKey);
        if (nextOptWithAudio) {
          nextKey = nextOptWithAudio.key;
        }
      }
    }

    if (nextKey !== "idle") {
      playIndividual(nextKey);
    } else {
      // Đã phát xong toàn bộ hàng đợi
      stopAll();
    }
  };

  // Lấy hoặc gọi API tải Presigned URL khi bấm phát (nếu cache chưa sẵn sàng)
  const getOrFetchAudio = async (
    key: AudioPlayingState,
  ): Promise<HTMLAudioElement | null> => {
    if (key === "idle") return null;

    if (key === "question") {
      if (questionAudioRef.current) return questionAudioRef.current;
      if (!questionId) return null;

      setLoadingKey("question");
      try {
        const detail = await questionApi.getById(questionId);
        if (detail?.audioPresignedUrl) {
          const audio = new Audio(detail.audioPresignedUrl);
          audio.preload = "auto";
          audio.onended = () => handleAudioEnded("question");
          audio.onerror = () => {
            if (currentPlayingKeyRef.current === "question") {
              handleAudioEnded("question");
            }
          };
          // Bắt buộc iOS buffer dữ liệu ngay khi tạo object
          audio.load();
          questionAudioRef.current = audio;
          return audio;
        }
      } catch (e) {
        console.error("Lỗi khi tải audio câu hỏi:", e);
      } finally {
        setLoadingKey(null);
      }
    } else {
      if (optionsAudiosRef.current[key]) return optionsAudiosRef.current[key];
      if (!questionId) return null;

      setLoadingKey(key);
      try {
        const detail = await questionApi.getById(questionId);
        if (detail?.options) {
          const optDetail = detail.options.find((o: any) => o.key === key);
          if (optDetail?.audioPresignedUrl) {
            const audio = new Audio(optDetail.audioPresignedUrl);
            audio.preload = "auto";
            audio.onended = () => handleAudioEnded(key);
            audio.onerror = () => {
              if (currentPlayingKeyRef.current === key) {
                handleAudioEnded(key);
              }
            };
            // Bắt buộc iOS buffer dữ liệu ngay khi tạo object
            audio.load();
            optionsAudiosRef.current[key] = audio;
            return audio;
          }
        }
      } catch (e) {
        console.error(`Lỗi khi tải audio đáp án ${key}:`, e);
      } finally {
        setLoadingKey(null);
      }
    }

    return null;
  };

  // Phát một âm thanh riêng lẻ (câu hỏi hoặc đáp án cụ thể)
  const playIndividual = async (key: AudioPlayingState) => {
    if (isMutedRef.current) return;

    stopAllCurrentPlayback();
    setPlayingState(key);
    currentPlayingKeyRef.current = key;

    // Phát event toàn cục để báo các audio khác tắt
    window.dispatchEvent(
      new CustomEvent("app-audio-play", {
        detail: { id: `sequence-${questionId}-${key}` },
      }),
    );

    const mainAudio = await getOrFetchAudio(key);

    // Nếu trạng thái phát đã bị hủy trong lúc đang tải
    if (currentPlayingKeyRef.current !== key || isMutedRef.current) {
      if (mainAudio) {
        mainAudio.pause();
        mainAudio.currentTime = 0;
      }
      return;
    }

    if (!mainAudio) {
      handleAudioEnded(key);
      return;
    }

    if (key === "question") {
      // Đối với câu hỏi, phát trực tiếp không cần prefix
      currentActiveAudioRef.current = mainAudio;
      mainAudio.play().catch(() => {
        handleAudioEnded(key);
      });
    } else {
      // Đối với đáp án, phát âm thanh prefix (A, B, C, D...) trước
      const optionItem = options.find((opt) => opt.key === key);
      const optionLabel = optionItem?.label || key;

      try {
        const prefixAudio = getPrefixAudio(optionLabel);

        if (prefixAudio) {
          // Reset trạng thái trước khi phát
          prefixAudio.pause();
          prefixAudio.currentTime = 0;

          currentActiveAudioRef.current = prefixAudio;

          let isMainAudioTriggered = false;

          // Hàm phát file âm thanh S3 chính của đáp án sau khi prefix kết thúc
          const playMainAudio = () => {
            if (isMainAudioTriggered) return;
            isMainAudioTriggered = true;

            if (transitionIntervalRef.current) {
              clearInterval(transitionIntervalRef.current);
              transitionIntervalRef.current = null;
            }

            prefixAudio.onended = null;
            prefixAudio.onerror = null;

            if (currentPlayingKeyRef.current === key && !isMutedRef.current) {
              mainAudio.onended = () => handleAudioEnded(key);
              mainAudio.onerror = () => {
                handleAudioEnded(key);
              };
              currentActiveAudioRef.current = mainAudio;
              mainAudio.currentTime = 0;
              mainAudio.play().catch(() => {
                handleAudioEnded(key);
              });
            }
          };

          // Kiểm tra gối đầu sớm 0.2s bằng interval 20ms (chỉ kích hoạt khi duration tải xong và > 0.4s)
          transitionIntervalRef.current = setInterval(() => {
            if (
              prefixAudio.duration > 0.4 &&
              prefixAudio.duration - prefixAudio.currentTime <= 0.2
            ) {
              playMainAudio();
            }
          }, 20);

          prefixAudio.onended = playMainAudio;
          prefixAudio.onerror = playMainAudio;

          prefixAudio.play().catch(() => {
            playMainAudio();
          });
        } else {
          // Fallback: phát trực tiếp main audio nếu không có prefix audio
          currentActiveAudioRef.current = mainAudio;
          mainAudio.onended = () => handleAudioEnded(key);
          mainAudio.onerror = () => {
            handleAudioEnded(key);
          };
          mainAudio.play().catch(() => {
            handleAudioEnded(key);
          });
        }
      } catch (e) {
        console.error("Lỗi khi phát prefix audio:", e);
        // Fallback: phát trực tiếp main audio
        currentActiveAudioRef.current = mainAudio;
        if (mainAudio) {
          mainAudio.onended = () => handleAudioEnded(key);
          mainAudio.onerror = () => {
            handleAudioEnded(key);
          };
          mainAudio.play().catch(() => {
            handleAudioEnded(key);
          });
        } else {
          handleAudioEnded(key);
        }
      }
    }
  };

  // Bắt đầu chuỗi phát toàn bộ (câu hỏi rồi đến các đáp án)
  const playAll = async () => {
    if (isMutedRef.current) return;

    isPlayingAllRef.current = true;
    setIsPlayingAll(true);

    if (hasQuestionAudio) {
      playIndividual("question");
    } else {
      const firstOptWithAudio = options.find((opt) => opt.audioKey);
      if (firstOptWithAudio) {
        playIndividual(firstOptWithAudio.key);
      } else {
        stopAll();
      }
    }
  };

  // Handler xử lý khi bấm nút play lẻ
  const handleTogglePlayItem = (key: AudioPlayingState) => {
    // Nếu đang phát chính item đó, bấm lần nữa để dừng toàn bộ
    if (playingState === key) {
      stopAll();
    } else {
      isPlayingAllRef.current = false;
      setIsPlayingAll(false);
      playIndividual(key);
    }
  };

  // Handler xử lý khi bấm play all
  const handleTogglePlayAll = () => {
    if (isPlayingAll) {
      stopAll();
    } else {
      playAll();
    }
  };

  // Tải trước ngầm các file âm thanh (câu hỏi & đáp án) sau khi slide hiển thị
  useEffect(() => {
    if (!isActive || !questionId) return;

    let isCancelled = false;
    const timer = setTimeout(() => {
      questionApi
        .getById(questionId)
        .then((detail) => {
          if (isCancelled || !detail) return;

          if (detail.audioPresignedUrl && !questionAudioRef.current) {
            const audio = new Audio(detail.audioPresignedUrl);
            audio.preload = "auto";
            audio.onended = () => handleAudioEnded("question");
            audio.onerror = () => {
              if (currentPlayingKeyRef.current === "question") {
                handleAudioEnded("question");
              }
            };
            // Gọi tường minh để iOS bắt đầu buffer dữ liệu (iOS bỏ qua preload="auto")
            audio.load();
            questionAudioRef.current = audio;
          }

          if (detail.options) {
            detail.options.forEach((opt: any) => {
              if (opt.audioPresignedUrl && !optionsAudiosRef.current[opt.key]) {
                const audio = new Audio(opt.audioPresignedUrl);
                audio.preload = "auto";
                audio.onended = () => handleAudioEnded(opt.key);
                audio.onerror = () => {
                  if (currentPlayingKeyRef.current === opt.key) {
                    handleAudioEnded(opt.key);
                  }
                };
                // Gọi tường minh để iOS bắt đầu buffer dữ liệu (iOS bỏ qua preload="auto")
                audio.load();
                optionsAudiosRef.current[opt.key] = audio;
              }
            });
          }
        })
        .catch(() => {});
    }, 400);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
      stopAll();
    };
  }, [questionId, isActive]);

  // Nghe sự kiện toàn cục để tắt nhạc nếu nguồn phát khác được bật lên
  useEffect(() => {
    const handleGlobalPlay = (e: Event) => {
      const customEvent = e as CustomEvent;
      const activeAudioId = customEvent.detail?.id;
      if (
        activeAudioId &&
        !activeAudioId.startsWith(`sequence-${questionId}-`)
      ) {
        stopAll();
      }
    };

    window.addEventListener("app-audio-play", handleGlobalPlay);
    return () => {
      window.removeEventListener("app-audio-play", handleGlobalPlay);
    };
  }, [questionId]);

  return {
    playingState,
    loadingKey,
    isPlayingAll,
    handleTogglePlayItem,
    handleTogglePlayAll,
    stopAll,
  };
};
