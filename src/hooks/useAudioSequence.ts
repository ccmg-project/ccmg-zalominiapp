import { useState, useEffect, useRef } from "react";
import { questionApi } from "@/api/questionApi";
import labelA from "@/assets/sounds/label_A.mp3";
import labelB from "@/assets/sounds/label_B.mp3";
import labelC from "@/assets/sounds/label_C.mp3";
import labelD from "@/assets/sounds/label_D.mp3";

const localPrefixUrls: Record<string, string> = {
  A: labelA,
  B: labelB,
  C: labelC,
  D: labelD,
};

// Pool 6 instance/nhãn: tránh iOS AbortError khi reuse instance vừa phát
// Tăng từ 2→6 để handle rapid question switching trên iOS (5-6 câu/giây)
const PREFIX_POOL_SIZE = 6;
const prefixAudioPool: Record<string, HTMLAudioElement[]> = {};
const prefixAudioPoolIndex: Record<string, number> = {};
// Track instance playback state để tránh reuse khi vẫn phát
const prefixAudioPlayingState: Record<string, boolean[]> = {};
let activeAudioOwnerQuestionId: string | null = null;

// Thực hiện preconnect tới domain để giảm thời gian thiết lập kết nối (DNS, TCP, TLS)
const preconnectToDomain = (url: string) => {
  if (!url) return;
  try {
    const parsed = new URL(url);
    const origin = parsed.origin;
    
    // Kiểm tra tránh thêm trùng lặp thẻ link
    if (document.querySelector(`link[href="${origin}"][rel="preconnect"]`)) {
      return;
    }

    const dnsLink = document.createElement("link");
    dnsLink.rel = "dns-prefetch";
    dnsLink.href = origin;
    document.head.appendChild(dnsLink);

    const preconnectLink = document.createElement("link");
    preconnectLink.rel = "preconnect";
    preconnectLink.href = origin;
    preconnectLink.crossOrigin = "anonymous";
    document.head.appendChild(preconnectLink);
  } catch (e) {
    // Bỏ qua nếu lỗi phân tích URL
  }
};

// Helper tải trước pool audio nhãn đáp án ngay khi tải trang
const preloadPrefixAudios = () => {
  try {
    // Kết nối trước tới host tĩnh nếu có cấu hình trong env
    const staticUrl = import.meta.env.VITE_S3_STATIC_SOUNDS_URL;
    if (staticUrl) {
      preconnectToDomain(staticUrl);
    }

    ["A", "B", "C", "D"].forEach((label) => {
      if (!prefixAudioPool[label]) {
        const audioUrl = localPrefixUrls[label];
        if (audioUrl) {
          // Tạo sẵn PREFIX_POOL_SIZE instance, đều được preload để tránh delay
          prefixAudioPool[label] = Array.from(
            { length: PREFIX_POOL_SIZE },
            () => {
              const audio = new Audio(audioUrl);
              audio.preload = "auto";
              audio.load();
              return audio;
            },
          );
          prefixAudioPoolIndex[label] = 0;
          // Track playback state cho mỗi instance
          prefixAudioPlayingState[label] = Array(PREFIX_POOL_SIZE).fill(false);
        }
      }
    });
  } catch (e) {
    console.error("Lỗi khi tải trước nhãn đáp án:", e);
  }
};

// Gọi tải trước ngay khi import module
preloadPrefixAudios();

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
  const fetchPromiseRef = useRef<Promise<any> | null>(null);
  const playbackSessionRef = useRef<number>(0);
  const isPlayingAllRef = useRef(false);
  const currentPlayingKeyRef = useRef<AudioPlayingState>("idle");
  const isMutedRef = useRef(isMuted);

  // Tham chiếu tới audio đang phát thực tế hiện tại (bao gồm cả file prefix)
  const currentActiveAudioRef = useRef<HTMLAudioElement | null>(null);

  // Lưu trữ timeout để chuyển tiếp và dự phòng phát audio
  const transitionTimerRef = useRef<any>(null);

  // Lấy hoặc tạo mới Promise gọi API để tránh gọi trùng lặp
  const getQuestionDetail = (qId: string): Promise<any> => {
    if (!fetchPromiseRef.current) {
      fetchPromiseRef.current = questionApi.getById(qId).then((detail) => {
        // Tự động kết nối trước tới S3 Bucket Host khi nhận được presigned URL
        if (detail?.audioPresignedUrl) {
          preconnectToDomain(detail.audioPresignedUrl);
        } else if (detail?.options) {
          const firstOptWithAudio = detail.options.find((o: any) => o.audioPresignedUrl);
          if (firstOptWithAudio) {
            preconnectToDomain(firstOptWithAudio.audioPresignedUrl as any);
          }
        }
        return detail;
      });
    }
    return fetchPromiseRef.current;
  };

  // Tạo HTMLAudioElement với preload sẵn sàng cho iOS
  const createAudioElement = (url: string): HTMLAudioElement => {
    const audio = new Audio(url);
    audio.preload = "auto";
    audio.load();
    return audio;
  };

  // Helper lấy audio nhãn từ pool, xoay vòng thực sự qua các instance để tránh trùng lặp trên iOS
  const getPrefixAudio = (label: string, markAsPlaying: boolean = true): HTMLAudioElement | null => {
    const upperLabel = label.toUpperCase().trim();

    if (!prefixAudioPool[upperLabel]) {
      const localUrl = localPrefixUrls[upperLabel];
      let audioUrl = localUrl;
      if (!audioUrl) {
        // Fallback lên S3 nếu không có file local (ví dụ E, F)
        const baseUrl = import.meta.env.VITE_S3_STATIC_SOUNDS_URL;
        if (!baseUrl) return null;
        audioUrl = `${baseUrl}/label_${upperLabel}.mp3`;
      }
      // Khởi tạo pool mới nếu chưa tồn tại (ví dụ: nhãn E, F từ S3)
      prefixAudioPool[upperLabel] = Array.from(
        { length: PREFIX_POOL_SIZE },
        () => {
          const audio = new Audio(audioUrl as string);
          audio.preload = "auto";
          audio.load();
          return audio;
        },
      );
      prefixAudioPoolIndex[upperLabel] = 0;
      prefixAudioPlayingState[upperLabel] = Array(PREFIX_POOL_SIZE).fill(false);
    }

    const pool = prefixAudioPool[upperLabel];
    const playingStates = prefixAudioPlayingState[upperLabel];
    const idx = prefixAudioPoolIndex[upperLabel] ?? 0;

    if (!markAsPlaying) {
      // Warm-up: chỉ cần gọi load() cho instance sắp tới để trình duyệt tải trước
      if (pool[idx]) {
        pool[idx].load();
      }
      return null;
    }

    // Xoay vòng chỉ số để lần phát sau sử dụng instance khác
    prefixAudioPoolIndex[upperLabel] = (idx + 1) % PREFIX_POOL_SIZE;
    playingStates[idx] = true;
    return pool[idx];
  };

  // Cập nhật ref isMuted để truy cập từ các callback bất đồng bộ
  useEffect(() => {
    isMutedRef.current = isMuted;
    if (isMuted) {
      stopAll();
    }
  }, [isMuted]);

  // Giải phóng bộ nhớ và dừng phát toàn bộ
  const stopAll = () => {
    playbackSessionRef.current += 1; // Hủy các phiên phát bất đồng bộ cũ
    isPlayingAllRef.current = false;
    setIsPlayingAll(false);
    setPlayingState("idle");
    currentPlayingKeyRef.current = "idle";

    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }

    // Chỉ dừng phát nếu chính slide này đang sở hữu luồng phát hoạt động hiện tại
    if (
      currentActiveAudioRef.current &&
      activeAudioOwnerQuestionId === questionId
    ) {
      currentActiveAudioRef.current.pause();
      currentActiveAudioRef.current.onended = null;
      currentActiveAudioRef.current.onerror = null;
      currentActiveAudioRef.current.currentTime = 0;
      currentActiveAudioRef.current = null;
    }
  };

  // Giải phóng toàn bộ tài nguyên Audio để tránh rò rỉ và tràn kênh âm thanh trên iOS WebView
  const releaseAllAudios = () => {
    stopAll();
    fetchPromiseRef.current = null; // Xóa cache Promise

    if (questionAudioRef.current) {
      const audio = questionAudioRef.current;
      audio.pause();
      audio.onended = null;
      audio.onerror = null;
      audio.src = "";
      audio.removeAttribute("src");
      audio.load();
      questionAudioRef.current = null;
    }

    Object.keys(optionsAudiosRef.current).forEach((key) => {
      const audio = optionsAudiosRef.current[key];
      if (audio) {
        audio.pause();
        audio.onended = null;
        audio.onerror = null;
        audio.src = "";
        audio.removeAttribute("src");
        audio.load();
      }
    });
    optionsAudiosRef.current = {};
  };

  const stopAllCurrentPlayback = () => {
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }

    // Chỉ dừng phát nếu chính slide này đang sở hữu luồng phát hoạt động hiện tại
    if (
      currentActiveAudioRef.current &&
      activeAudioOwnerQuestionId === questionId
    ) {
      currentActiveAudioRef.current.pause();
      currentActiveAudioRef.current.onended = null; // Ngăn chặn callback chạy ngầm
      currentActiveAudioRef.current.onerror = null; // Ngăn chặn callback chạy ngầm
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
        const detail = await getQuestionDetail(questionId);
        if (detail?.audioPresignedUrl) {
          const audio = createAudioElement(detail.audioPresignedUrl);
          audio.onended = () => handleAudioEnded("question");
          audio.onerror = () => {
            if (currentPlayingKeyRef.current === "question") {
              handleAudioEnded("question");
            }
          };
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
        const detail = await getQuestionDetail(questionId);
        if (detail?.options) {
          const optDetail = detail.options.find((o: any) => o.key === key);
          if (optDetail?.audioPresignedUrl) {
            const audio = createAudioElement(optDetail.audioPresignedUrl);
            audio.onended = () => handleAudioEnded(key);
            audio.onerror = () => {
              if (currentPlayingKeyRef.current === key) {
                handleAudioEnded(key);
              }
            };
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

    playbackSessionRef.current += 1;
    const currentSession = playbackSessionRef.current;

    // Đánh dấu slide này đang sở hữu luồng phát hoạt động trước khi stop để tránh race condition
    activeAudioOwnerQuestionId = questionId || null;

    stopAllCurrentPlayback();
    setPlayingState(key);
    currentPlayingKeyRef.current = key;

    // Phát event toàn cục để báo các audio khác tắt
    window.dispatchEvent(
      new CustomEvent("app-audio-play", {
        detail: { id: `sequence-${questionId}-${key}` },
      }),
    );

    if (key === "question") {
      // Đối với câu hỏi: phát trực tiếp không cần prefix, nhưng phải await tải
      const mainAudio = await getOrFetchAudio(key);
      if (playbackSessionRef.current !== currentSession || isMutedRef.current) {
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

      currentActiveAudioRef.current = mainAudio;
      mainAudio.onended = () => {
        if (playbackSessionRef.current === currentSession) {
          handleAudioEnded(key);
        }
      };
      mainAudio.onerror = () => {
        if (playbackSessionRef.current === currentSession) {
          handleAudioEnded(key);
        }
      };
      mainAudio.play().catch(() => {
        if (playbackSessionRef.current === currentSession) {
          handleAudioEnded(key);
        }
      });
    } else {
      // Đối với đáp án: phát prefix audio (A, B, C, D...) trước ngay lập tức để giữ user gesture context trên iOS
      const optionItem = options.find((opt) => opt.key === key);
      const optionLabel = optionItem?.label || key;
      const upperLabel = optionLabel.toUpperCase().trim();

      // Bắt đầu tải main audio song song ở background (không await ở đây để tránh đứt gãy tương tác người dùng)
      const mainAudioPromise = getOrFetchAudio(key);
      let isMainAudioTriggered = false;
      let prefixAudio: HTMLAudioElement | null = null;

      const markPrefixIdle = () => {
        if (prefixAudio && prefixAudioPlayingState[upperLabel]) {
          const poolIndex = prefixAudioPool[upperLabel].indexOf(prefixAudio);
          if (poolIndex !== -1) {
            prefixAudioPlayingState[upperLabel][poolIndex] = false;
          }
        }
      };

      // Hàm phát file âm thanh S3 chính của đáp án sau khi prefix kết thúc hoặc lỗi/fallback
      const playMainAudio = async () => {
        if (playbackSessionRef.current !== currentSession) return;
        if (isMainAudioTriggered) return;
        isMainAudioTriggered = true;

        if (transitionTimerRef.current) {
          clearTimeout(transitionTimerRef.current);
          transitionTimerRef.current = null;
        }

        if (prefixAudio) {
          prefixAudio.onended = null;
          prefixAudio.onerror = null;
          markPrefixIdle();
        }

        // Lấy trực tiếp từ cache đồng bộ để tránh microtask delay của Promise
        let mainAudio: HTMLAudioElement | null =
          optionsAudiosRef.current[key] || null;
        if (!mainAudio) {
          mainAudio = await mainAudioPromise;
        }

        if (
          playbackSessionRef.current !== currentSession ||
          isMutedRef.current
        ) {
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

        currentActiveAudioRef.current = mainAudio;
        mainAudio.onended = () => {
          if (playbackSessionRef.current === currentSession) {
            handleAudioEnded(key);
          }
        };
        mainAudio.onerror = () => {
          if (playbackSessionRef.current === currentSession) {
            handleAudioEnded(key);
          }
        };
        mainAudio.currentTime = 0;
        mainAudio.play().catch(() => {
          if (playbackSessionRef.current === currentSession) {
            handleAudioEnded(key);
          }
        });
      };

      try {
        prefixAudio = getPrefixAudio(optionLabel);

        if (prefixAudio) {
          // Reset trạng thái trước khi phát
          prefixAudio.pause();
          prefixAudio.currentTime = 0;
          currentActiveAudioRef.current = prefixAudio;

          prefixAudio.onended = () => playMainAudio();
          prefixAudio.onerror = () => {
            markPrefixIdle();
            playMainAudio();
          };

          // Phát âm thanh nhãn đồng bộ trong user gesture call stack (được trình duyệt chấp nhận)
          prefixAudio.play().catch((e) => {
            console.error(
              "Lỗi phát prefix audio, tự động bỏ qua sang main audio:",
              e,
            );
            markPrefixIdle();
            playMainAudio();
          });

          // Cơ chế an toàn (Safety fallback): nếu sau 1000ms mà prefix chưa kết thúc/lỗi, tự động phát main audio
          transitionTimerRef.current = setTimeout(() => {
            if (
              playbackSessionRef.current === currentSession &&
              !isMainAudioTriggered
            ) {
              console.warn(
                "Safety fallback triggered: prefix audio stuck or took too long",
              );
              markPrefixIdle();
              playMainAudio();
            }
          }, 1000);
        } else {
          // Fallback phát trực tiếp main audio nếu không tìm thấy prefix audio
          playMainAudio();
        }
      } catch (e) {
        console.error("Lỗi khi phát prefix audio:", e);
        markPrefixIdle();
        playMainAudio();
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

  // Tải trước thông tin chi tiết câu hỏi (chứa presigned URL) ngay khi mount để cache sẵn
  useEffect(() => {
    if (questionId) {
      getQuestionDetail(questionId).catch(() => {});
    }
  }, [questionId]);

  // Tải trước ngầm các file âm thanh (câu hỏi & đáp án) sau khi slide hiển thị
  useEffect(() => {
    if (!isActive || !questionId) return;

    // Warm-up pool để iOS có thời gian decode buffer
    try {
      ["A", "B", "C", "D"].forEach((lbl) => {
        getPrefixAudio(lbl.toUpperCase(), false);
      });
    } catch (e) {
      console.error("Lỗi preload nhãn:", e);
    }

    let isCancelled = false;

    // Gọi API và tạo Audio element ngay lập tức (không trì hoãn)
    // Presigned URL đã được preconnect sẵn, nên tốc độ tải rất nhanh
    getQuestionDetail(questionId)
      .then((detail) => {
        if (isCancelled || !detail) return;

        if (detail.audioPresignedUrl && !questionAudioRef.current) {
          const audio = createAudioElement(detail.audioPresignedUrl);
          audio.onended = () => handleAudioEnded("question");
          audio.onerror = () => {
            if (currentPlayingKeyRef.current === "question") {
              handleAudioEnded("question");
            }
          };
          questionAudioRef.current = audio;
        }

        if (detail.options) {
          detail.options.forEach((opt: any) => {
            if (opt.audioPresignedUrl && !optionsAudiosRef.current[opt.key]) {
              const audio = createAudioElement(opt.audioPresignedUrl);
              audio.onended = () => handleAudioEnded(opt.key);
              audio.onerror = () => {
                if (currentPlayingKeyRef.current === opt.key) {
                  handleAudioEnded(opt.key);
                }
              };
              optionsAudiosRef.current[opt.key] = audio;
            }
          });
        }
      })
      .catch(() => {});

    return () => {
      isCancelled = true;
      releaseAllAudios();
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
