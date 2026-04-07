import React, { useRef, useState, useEffect } from "react";
import { Box, Text } from "zmp-ui";
import { RiCloseLine, RiVolumeUpLine, RiVolumeMuteLine, RiLoader4Line } from "@remixicon/react";

interface AdModalProps {
  visible: boolean;
  onClose: () => void;
  onAdFinished: () => void;
  videoUrl?: string; // Optional custom video URL
}

const AdModal: React.FC<AdModalProps> = ({
  visible,
  onClose,
  onAdFinished,
  videoUrl, // Provided by useAdVideo hook in the caller
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(5); // Minimum 5s to skip
  const [canSkip, setCanSkip] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Reset state when modal becomes visible
  useEffect(() => {
    if (visible) {
      setIsPlaying(false);
      setTimeLeft(5);
      setCanSkip(false);
      setIsLoading(true);
    } else {
      // Pause video when hiding
      if (videoRef.current) {
        videoRef.current.pause();
      }
    }
  }, [visible]);

  // Start countdown ONLY after video is ready to play
  useEffect(() => {
    if (isLoading) return; // Wait until video has loaded

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanSkip(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isLoading]);

  const handleSkipOrFinish = () => {
    onAdFinished(); // Grant reward
    onClose();
  };

  const handleVideoEnd = () => {
    handleSkipOrFinish(); // Auto finish if watched till end
  };

  if (!visible) return null;

  return (
    <Box
      className="fixed inset-0 z-[1001] flex items-center justify-center bg-black"
      style={{ paddingTop: "var(--zaui-safe-area-inset-top)" }}
    >
      {/* Top Bar Navigation — all controls on LEFT to avoid Zalo's top-right native icons */}
      <Box className="absolute top-0 left-0 p-4 pt-10 flex items-center gap-3 z-10">
        {/* Mute Toggle */}
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white backdrop-blur-sm"
        >
          {isMuted ? <RiVolumeMuteLine size={20} /> : <RiVolumeUpLine size={20} />}
        </button>

        {/* Skip Button or Countdown */}
        {canSkip ? (
          <button
            onClick={handleSkipOrFinish}
            className="flex items-center gap-1 px-4 py-2 rounded-full bg-white/20 text-white backdrop-blur-sm text-sm font-semibold hover:bg-white/30 transition-colors"
          >
            Bỏ qua <RiCloseLine size={16} />
          </button>
        ) : (
          <Box className="px-4 py-2 rounded-full bg-black/40 text-white backdrop-blur-sm flex items-center">
            <Text className="text-sm font-semibold">
              Bỏ qua sau {timeLeft}s
            </Text>
          </Box>
        )}
      </Box>

      {/* Video Container */}
      <Box className="absolute inset-0 flex items-center justify-center overflow-hidden">
        {isLoading && (
          <Box className="absolute inset-0 flex items-center justify-center z-10 bg-black/60">
            <RiLoader4Line className="w-8 h-8 text-white animate-spin" />
            <Text className="text-white mt-2 font-medium ml-2">
              Đang tải quảng cáo...
            </Text>
          </Box>
        )}
        <video
          ref={videoRef}
          src={videoUrl}
          className="absolute inset-0 w-full h-full object-contain"
          autoPlay
          playsInline
          muted={isMuted}
          onEnded={handleVideoEnd}
          onCanPlay={() => setIsLoading(false)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />

        {/* Subtle gradient overlay to make text readable */}
        <Box className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80 pointer-events-none" />
      </Box>
    </Box>
  );
};

export default AdModal;
