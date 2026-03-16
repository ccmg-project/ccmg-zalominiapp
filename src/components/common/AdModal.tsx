import React, { useRef, useState, useEffect } from "react";
import { Box, Text } from "zmp-ui";
import { X, Volume2, VolumeX, Loader2 } from "lucide-react";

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
  videoUrl = "https://www.w3schools.com/html/mov_bbb.mp4", // Mock video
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
    } else {
      // Pause video when hiding
      if (videoRef.current) {
        videoRef.current.pause();
      }
    }
  }, [visible]);

  const handleSkipOrFinish = () => {
    onAdFinished(); // Grant reward
    onClose();
  };

  const handleVideoEnd = () => {
    handleSkipOrFinish(); // Auto finish if watched till end
  };

  if (!visible) return null;

  return (
    <Box className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      {/* Top Bar Navigation */}
      <Box className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10">
        {/* Mute Toggle */}
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="w-10 h-10 rounded-full bg-white/20 flex flex-col items-center justify-center text-white backdrop-blur-sm"
        >
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>

        {/* Skip Button or Countdown */}
        {canSkip ? (
          <button
            onClick={handleSkipOrFinish}
            className="flex items-center gap-1 px-4 py-2 rounded-full bg-white/20 text-white backdrop-blur-sm text-sm font-semibold hover:bg-white/30 transition-colors"
          >
            Bỏ qua <X size={16} />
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
            <Loader2 className="w-8 h-8 text-white animate-spin" />
            <Text className="text-white mt-2 font-medium ml-2">Đang tải quảng cáo...</Text>
          </Box>
        )}
        <video
          ref={videoRef}
          src={videoUrl}
          className="absolute inset-0 w-full h-full object-cover"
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

      {/* Bottom Information (Mock Ad info) */}
      <Box className="absolute bottom-0 left-0 right-0 p-6 flex flex-col justify-end z-10 pointers-events-none">
        <Box className="flex items-end justify-between pointer-events-auto w-full">
          <Box className="pr-4 flex-1">
            <Text className="text-white bg-blue-600 px-2 flex items-center justify-center rounded text-[10px] font-bold w-max h-5 mb-2">
              Quảng Cáo
            </Text>
            <Text className="text-white font-bold text-lg leading-tight mb-1">
              Học Cùng Zalo Mini App
            </Text>
            <Text className="text-gray-200 text-sm line-clamp-2 leading-snug">
              Trải nghiệm thi trắc nghiệm tuyệt vời nhất với đầy đủ tính năng ôn luyện thông minh.
            </Text>
          </Box>
          <button 
            onClick={() => console.log('Ad Clicked')}
            className="shrink-0 bg-white text-black font-bold px-4 h-10 rounded-full text-sm animate-pulse shadow-lg"
          >
            Tải Ngay
          </button>
        </Box>
      </Box>
    </Box>
  );
};

export default AdModal;
