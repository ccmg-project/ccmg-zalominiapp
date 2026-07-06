import { useState, useEffect, useRef } from "react";
import { questionApi } from "@/api/questionApi";
import { base64Labels } from "@/assets/sounds/base64Labels";
import { resolveQuestionData } from "@/utils/quizHelpers";

// Thực hiện preconnect tới domain để giảm thời gian thiết lập kết nối (DNS, TCP, TLS)
const preconnectToDomain = (url: string) => {
  if (!url) return;
  try {
    const parsed = new URL(url);
    const origin = parsed.origin;
    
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
  } catch (e) {}
};

export type AudioPlayingState = "idle" | "question" | string;

interface UseAudioSequenceProps {
  questionId: string | undefined;
  isActive: boolean;
  isMuted: boolean;
  hasQuestionAudio: boolean;
  options: Array<{ key: string; label: string; audioKey?: string }>;
}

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
  const fetchPromisesRef = useRef<Record<string, Promise<any>>>({});
  const playbackSessionRef = useRef<number>(0);
  const isPlayingAllRef = useRef(false);
  const currentPlayingKeyRef = useRef<AudioPlayingState>("idle");
  const isMutedRef = useRef(isMuted);

  const currentActiveAudioRef = useRef<HTMLAudioElement | null>(null);
  const transitionTimerRef = useRef<any>(null);
  const isUnmountedRef = useRef(false);

  // Lấy chi tiết câu hỏi từ API và giải quyết đa ngôn ngữ để lấy đúng audioPresignedUrl từ translations
  const getQuestionDetail = (qId: string): Promise<any> => {
    if (!fetchPromisesRef.current[qId]) {
      fetchPromisesRef.current[qId] = questionApi.getById(qId).then((rawDetail) => {
        if (!rawDetail) return null;
        const detail = resolveQuestionData(rawDetail);
        console.log("detail", detail);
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
    return fetchPromisesRef.current[qId];
  };

  const createAudioElement = (url: string): HTMLAudioElement => {
    const audio = new Audio(url);
    audio.preload = "auto";
    audio.load();
    return audio;
  };

  const getPrefixAudio = (label: string): HTMLAudioElement | null => {
    const upperLabel = label.toUpperCase().trim();
    const localUrl = base64Labels[upperLabel];
    let audioUrl = localUrl;
    if (!audioUrl) {
      const baseUrl = import.meta.env.VITE_S3_STATIC_SOUNDS_URL;
      if (!baseUrl) return null;
      audioUrl = `${baseUrl}/label_${upperLabel}.mp3`;
    }
    
    const audio = new Audio(audioUrl);
    audio.preload = "auto";
    return audio;
  };

  useEffect(() => {
    isMutedRef.current = isMuted;
    if (isMuted) {
      stopAll();
    }
  }, [isMuted]);

  const stopAll = () => {
    playbackSessionRef.current += 1;
    isPlayingAllRef.current = false;
    setIsPlayingAll(false);
    setPlayingState("idle");
    currentPlayingKeyRef.current = "idle";

    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }

    if (currentActiveAudioRef.current) {
      currentActiveAudioRef.current.pause();
      currentActiveAudioRef.current.onended = null;
      currentActiveAudioRef.current.onerror = null;
      currentActiveAudioRef.current.currentTime = 0;
      currentActiveAudioRef.current = null;
    }
  };

  const releaseAllAudios = () => {
    stopAll();
    fetchPromisesRef.current = {};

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

    if (currentActiveAudioRef.current) {
      currentActiveAudioRef.current.pause();
      currentActiveAudioRef.current.onended = null;
      currentActiveAudioRef.current.onerror = null;
      currentActiveAudioRef.current.currentTime = 0;
      currentActiveAudioRef.current = null;
    }
  };

  function handleAudioEnded(finishedKey: AudioPlayingState) {
    if (isPlayingAllRef.current) {
      playNextInQueue(finishedKey);
    } else {
      setPlayingState("idle");
      currentPlayingKeyRef.current = "idle";
    }
  }

  function playNextInQueue(currentKey: AudioPlayingState) {
    if (isMutedRef.current) {
      stopAll();
      return;
    }

    let nextKey: AudioPlayingState = "idle";

    if (currentKey === "question") {
      const firstOptWithAudio = options.find((opt) => opt.audioKey);
      if (firstOptWithAudio) {
        nextKey = firstOptWithAudio.key;
      }
    } else {
      const currentIndex = options.findIndex((opt) => opt.key === currentKey);
      if (currentIndex !== -1 && currentIndex < options.length - 1) {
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
      stopAll();
    }
  }

  const getOrFetchAudio = async (
    key: AudioPlayingState,
    session: number,
  ): Promise<HTMLAudioElement | null> => {
    if (key === "idle") return null;

    const isCancelled = () => {
      return playbackSessionRef.current !== session || isUnmountedRef.current;
    };

    if (key === "question") {
      if (questionAudioRef.current) return questionAudioRef.current;
      if (!questionId) return null;

      if (isCancelled()) return null;
      setLoadingKey("question");
      try {
        const detail = await getQuestionDetail(questionId);
        if (isCancelled()) return null;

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
        if (!isCancelled()) {
          setLoadingKey(null);
        }
      }
    } else {
      if (optionsAudiosRef.current[key]) return optionsAudiosRef.current[key];
      if (!questionId) return null;

      if (isCancelled()) return null;
      setLoadingKey(key);
      try {
        const detail = await getQuestionDetail(questionId);
        if (isCancelled()) return null;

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
        if (!isCancelled()) {
          setLoadingKey(null);
        }
      }
    }

    return null;
  };

  const preloadNextOptionsSequentially = async (currentKey: AudioPlayingState, session: number) => {
    let startIndex = -1;
    if (currentKey === "question") {
      startIndex = 0;
    } else {
      startIndex = options.findIndex((opt) => opt.key === currentKey) + 1;
    }

    if (startIndex === -1 || startIndex >= options.length) return;

    const remainingOpts = options.slice(startIndex).filter((opt) => opt.audioKey);

    for (const opt of remainingOpts) {
      if (playbackSessionRef.current !== session || isMutedRef.current) break;

      await new Promise<void>((resolve) => {
        if (optionsAudiosRef.current[opt.key]) {
          resolve();
          return;
        }

        getOrFetchAudio(opt.key, session).then((audio) => {
          if (audio) {
            audio.addEventListener("canplaythrough", () => resolve(), { once: true });
            audio.addEventListener("error", () => resolve(), { once: true });
            // Timeout 2 giây để không treo hàng đợi nếu kết nối quá kém
            setTimeout(resolve, 2000);
          } else {
            resolve();
          }
        }).catch(() => resolve());
      });
    }
  };

  const executeAudioPlay = (audio: HTMLAudioElement, key: AudioPlayingState, session: number) => {
    if (playbackSessionRef.current !== session || isMutedRef.current) {
      audio.pause();
      audio.currentTime = 0;
      return;
    }

    currentActiveAudioRef.current = audio;
    audio.onended = () => {
      if (playbackSessionRef.current === session) handleAudioEnded(key);
    };
    audio.onerror = () => {
      if (playbackSessionRef.current === session) handleAudioEnded(key);
    };
    audio.currentTime = 0;
    audio.play()
      .then(() => {
        preloadNextOptionsSequentially(key, session);
      })
      .catch(() => {
        if (playbackSessionRef.current === session) handleAudioEnded(key);
      });
  };

  const fetchAndPlayQuestionAsync = async (session: number) => {
    const mainAudio = await getOrFetchAudio("question", session);
    if (playbackSessionRef.current !== session || isMutedRef.current) {
      if (mainAudio) {
        mainAudio.pause();
        mainAudio.currentTime = 0;
      }
      return;
    }

    if (!mainAudio) {
      handleAudioEnded("question");
      return;
    }

    executeAudioPlay(mainAudio, "question", session);
  };

  function playIndividual(key: AudioPlayingState) {
    if (isMutedRef.current || key === "idle") return;

    playbackSessionRef.current += 1;
    const currentSession = playbackSessionRef.current;

    stopAllCurrentPlayback();
    setPlayingState(key);
    currentPlayingKeyRef.current = key;

    window.dispatchEvent(
      new CustomEvent("app-audio-play", {
        detail: { id: `sequence-${questionId}-${key}` },
      }),
    );

    if (key === "question") {
      const cachedAudio = questionAudioRef.current;
      if (cachedAudio) {
        executeAudioPlay(cachedAudio, "question", currentSession);
      } else {
        fetchAndPlayQuestionAsync(currentSession);
      }
    } else {
      const optionItem = options.find((opt) => opt.key === key);
      const optionLabel = optionItem?.label || key;

      let mainAudioPromise: Promise<HTMLAudioElement | null> | null = null;
      let isMainAudioTriggered = false;
      let prefixAudio: HTMLAudioElement | null = null;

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
        }

        let mainAudio: HTMLAudioElement | null = optionsAudiosRef.current[key] || null;
        if (!mainAudio) {
          if (!mainAudioPromise) {
            mainAudioPromise = getOrFetchAudio(key, currentSession);
          }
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

        executeAudioPlay(mainAudio, key, currentSession);
      };

      try {
        prefixAudio = getPrefixAudio(optionLabel);

        if (prefixAudio) {
          currentActiveAudioRef.current = prefixAudio;

          prefixAudio.onended = () => playMainAudio();
          prefixAudio.onerror = () => playMainAudio();

          // Kích hoạt phát nhãn ngay lập tức trong luồng User Gesture đồng bộ chính
          prefixAudio.play().catch((e) => {
            console.error(
              "Lỗi phát prefix audio, tự động bỏ qua sang main audio:",
              e,
            );
            playMainAudio();
          });

          // Sau khi lệnh phát nhãn đã được gửi đi an toàn, mới bắt đầu gọi tải ngầm main audio S3
          mainAudioPromise = getOrFetchAudio(key, currentSession);

          transitionTimerRef.current = setTimeout(() => {
            if (
              playbackSessionRef.current === currentSession &&
              !isMainAudioTriggered
            ) {
              playMainAudio();
            }
          }, 1000);
        } else {
          mainAudioPromise = getOrFetchAudio(key, currentSession);
          playMainAudio();
        }
      } catch (e) {
        console.error("Lỗi khi phát prefix audio:", e);
        playMainAudio();
      }
    }
  }

  function playAll() {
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
  }

  const handleTogglePlayItem = (key: AudioPlayingState) => {
    if (playingState === key) {
      stopAll();
    } else {
      isPlayingAllRef.current = false;
      setIsPlayingAll(false);
      playIndividual(key);
    }
  };

  const handleTogglePlayAll = () => {
    if (isPlayingAll) {
      stopAll();
    } else {
      playAll();
    }
  };

  useEffect(() => {
    if (!isActive || !questionId) return;

    // Tải trước metadata câu hỏi (presigned URL) để sẵn sàng khi user click play
    getQuestionDetail(questionId).catch(() => {});

    return () => {
      releaseAllAudios();
    };
  }, [questionId, isActive]);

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

  useEffect(() => {
    isUnmountedRef.current = false;
    return () => {
      isUnmountedRef.current = true;
    };
  }, []);

  return {
    playingState,
    loadingKey,
    isPlayingAll,
    handleTogglePlayItem,
    handleTogglePlayAll,
    stopAll,
  };
};
