import React from "react";
import { Box, Text, Modal } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { TierBadge } from "@/components/common/ui/TierBadge";
import { RiCloseLine, RiTrophyLine } from "react-icons/ri";

interface LevelUpModalProps {
  visible: boolean;
  tierName: string;
  onClose: () => void;
}

// Component Hộp thoại chúc mừng thăng cấp có thiết kế cao cấp, hiệu ứng lấp lánh và chuyển động mượt mà
const LevelUpModal: React.FC<LevelUpModalProps> = ({
  visible,
  tierName,
  onClose,
}) => {
  const navigate = useNavigate();

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      maskClosable={true}
      className="levelup-modal-wrapper p-0 overflow-hidden rounded-3xl"
    >
      {/* Khai báo style inline cho các hiệu ứng hoạt họa độc quyền của Modal thăng cấp */}
      <style>{`
        @keyframes levelup-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes levelup-float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
          100% { transform: translateY(0px); }
        }
        @keyframes levelup-pulse {
          0% { transform: scale(0.95); opacity: 0.15; }
          50% { transform: scale(1.15); opacity: 0.35; }
          100% { transform: scale(0.95); opacity: 0.15; }
        }
        @keyframes levelup-shine {
          0% { left: -100%; }
          100% { left: 100%; }
        }
        .levelup-animate-spin-slow {
          animation: levelup-spin 20s linear infinite;
        }
        .levelup-animate-float {
          animation: levelup-float 3s ease-in-out infinite;
        }
        .levelup-animate-pulse-slow {
          animation: levelup-pulse 3s ease-in-out infinite;
        }
        .levelup-shining-btn {
          position: relative;
          overflow: hidden;
        }
        .levelup-shining-btn::after {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 50%;
          height: 100%;
          background: linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0) 100%);
          transform: skewX(-25deg);
          animation: levelup-shine 2.5s infinite;
        }
        /* Ghi đè CSS của ZMP Modal để hiển thị tràn viền hoàn toàn */
        .levelup-modal-wrapper .zaui-modal-content-main,
        .levelup-modal-wrapper .zmp-modal-content-main {
          padding: 0 !important;
          border-radius: 24px !important;
          overflow: hidden !important;
        }
        .levelup-modal-wrapper .zaui-modal-close-btn,
        .levelup-modal-wrapper .zmp-modal-close-btn {
          display: none !important;
        }
      `}</style>

      <Box className="relative flex flex-col items-center text-center p-7 bg-gradient-to-b from-amber-50 via-white to-white overflow-hidden max-w-[340px] mx-auto">
        
        {/* Nút đóng góc trên bên phải được tùy chỉnh thẩm mỹ */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-slate-100/50 hover:bg-slate-100 flex items-center justify-center text-slate-400 active:scale-90 transition-all"
        >
          <RiCloseLine size={20} />
        </button>

        {/* Hào quang xoay tròn phía sau huy hiệu */}
        <Box className="absolute top-8 w-44 h-44 rounded-full bg-amber-400/10 blur-xl levelup-animate-pulse-slow" />
        
        {/* Khung tròn chứa huy hiệu thăng cấp có bóng đổ lớn và chuyển động trôi lơ lửng */}
        <Box className="relative w-28 h-28 rounded-full bg-white shadow-[0_16px_36px_rgba(245,158,11,0.22)] flex items-center justify-center border-2 border-amber-200/40 mb-6 levelup-animate-float z-10">
          <TierBadge tierName={tierName} size={84} />
          
          {/* Sparkles SVG trang trí nhỏ đính kèm hai bên huy hiệu */}
          <span className="absolute -top-1 -right-1 text-amber-500 animate-bounce">✨</span>
          <span className="absolute -bottom-1 -left-1 text-amber-400">⭐</span>
        </Box>

        {/* Phân đề mục trên nhỏ gọn */}
        <Box className="flex items-center gap-1 bg-amber-50 border border-amber-100 px-3 py-1 rounded-full mb-3 z-10">
          <RiTrophyLine size={12} className="text-amber-600 animate-pulse" />
          <Text className="text-[10px] font-black text-amber-600 uppercase tracking-widest leading-none">
            DANH HIỆU MỚI ĐÃ MỞ KHÓA
          </Text>
        </Box>

        {/* Tiêu đề chúc mừng nổi bật với gradient */}
        <Text className="text-xl font-extrabold bg-gradient-to-r from-amber-600 via-orange-500 to-amber-700 bg-clip-text text-transparent uppercase tracking-wider mb-2 select-none z-10">
          Chúc Mừng Lên Cấp!
        </Text>

        {/* Lời chúc chi tiết */}
        <Text className="text-[13px] text-slate-400 leading-relaxed mb-6 px-3 select-none z-10">
          Bạn đã hoàn thành xuất sắc các chặng thử thách và chính thức ghi danh vào bảng vàng cấp độ:
        </Text>

        {/* Cấp độ mới tối giản */}
        <Text className="font-black text-amber-600 text-2xl uppercase tracking-wider mb-6 z-10">
          {tierName}
        </Text>

        {/* Nút hành động */}
        <Box className="flex flex-col gap-2 w-full z-10">
          <button
            onClick={onClose}
            className="levelup-shining-btn w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-sm active:scale-95 transition-all duration-150 shadow-[0_8px_20px_rgba(245,158,11,0.3)]"
          >
            Tuyệt vời!
          </button>

          <button
            onClick={() => {
              onClose();
              navigate("/leaderboard");
            }}
            className="w-full py-3 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-500 font-extrabold text-sm active:scale-95 transition-all duration-150 border border-slate-200/50"
          >
            Xem bảng xếp hạng
          </button>
        </Box>
      </Box>
    </Modal>
  );
};

export default LevelUpModal;
