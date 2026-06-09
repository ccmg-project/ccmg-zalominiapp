import React from "react";
import {
  RiVolumeUpLine,
  RiStopCircleLine,
  RiLoader4Line,
} from "@remixicon/react";

export interface MuteButtonProps {
  isPlaying: boolean; // Trạng thái đang phát âm thanh
  isLoading: boolean; // Trạng thái đang tải âm thanh
  isMuted?: boolean; // Trạng thái tắt tiếng toàn hệ thống
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void; // Callback khi click vào nút
  className?: string; // Tùy biến class CSS cho phần định vị bên ngoài
  iconSize?: number; // Kích thước của icon hiển thị (mặc định là 16)
  title?: string; // Tiêu đề khi hover
}

// Component nút phát/dừng âm thanh dùng chung cho QuestionCard và AnswerOptions
const MuteButton: React.FC<MuteButtonProps> = React.memo(
  ({
    isPlaying,
    isLoading,
    isMuted = false,
    onClick,
    className = "",
    iconSize = 16,
    title = "",
  }) => {
    // Nếu ở trạng thái tắt tiếng, ẩn nút hoàn toàn
    if (isMuted) {
      return <button className="invisible transition-none" aria-hidden="true" />;
    }

    return (
      <button
        type="button"
        onClick={onClick}
        disabled={isLoading}
        title={title}
        className={`flex items-center justify-center w-8 h-8 rounded-full border shadow-sm transition-all active:scale-90 ${
          isPlaying
            ? "bg-amber-100 text-amber-600 border-amber-200"
            : "bg-blue-50 text-blue-500 border-blue-100"
        } ${isLoading ? "opacity-60 cursor-not-allowed" : ""} ${className}`}
      >
        {isLoading ? (
          <RiLoader4Line size={iconSize} className="animate-spin" />
        ) : isPlaying ? (
          <RiStopCircleLine size={iconSize} className="animate-pulse" />
        ) : (
          <RiVolumeUpLine size={iconSize} />
        )}
      </button>
    );
  },
);

export default MuteButton;
