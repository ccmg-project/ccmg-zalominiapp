import React from "react";
import { Box, Text, Modal } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { RiVipCrown2Fill } from "@remixicon/react";

interface LevelUpModalProps {
  visible: boolean;
  tierName: string;
  onClose: () => void;
}

// Component Hộp thoại chúc mừng thăng cấp cho học viên khi đạt mốc điểm mới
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
      maskClosable={false}
      className="p-0 overflow-hidden"
    >
      <Box className="flex flex-col items-center text-center p-4">
        {/* Biểu tượng vinh danh cấp bậc mới */}
        <Box className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center mb-4 animate-bounce">
          <RiVipCrown2Fill size={44} className="text-amber-500" />
        </Box>

        {/* Tiêu đề chúc mừng */}
        <Text className="text-xl font-extrabold text-amber-600 uppercase tracking-wide mb-1">
          Chúc Mừng Thăng Cấp!
        </Text>
        
        {/* Nội dung chúc mừng và bậc xếp hạng mới */}
        <Text className="text-sm text-slate-500 mb-6 px-2 leading-relaxed">
          Bạn đã chính thức thăng cấp và đạt danh hiệu <br />
          <span className="font-extrabold text-slate-800 text-base">{tierName}</span>
        </Text>

        {/* Nút hành động */}
        <Box className="flex flex-col gap-2 w-full mt-2">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-amber-500 text-white font-extrabold text-sm active:scale-[0.98] transition-transform duration-150 shadow-md"
          >
            Tuyệt vời!
          </button>
          
          <button
            onClick={() => {
              onClose();
              navigate("/leaderboard");
            }}
            className="w-full py-2.5 rounded-2xl bg-slate-50 text-slate-600 font-bold text-sm active:scale-[0.98] transition-transform duration-150 border border-slate-200"
          >
            Xem bảng xếp hạng
          </button>
        </Box>
      </Box>
    </Modal>
  );
};

export default LevelUpModal;
