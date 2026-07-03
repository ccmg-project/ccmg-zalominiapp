import React from "react";
import { Box, Text, Modal } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { TierBadge } from "@/components/common/ui/TierBadge";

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
      className="p-0 overflow-hidden rounded-3xl"
    >
      <Box className="relative flex flex-col items-center text-center p-6 bg-gradient-to-b from-amber-50/40 via-white to-white overflow-hidden">
        
        {/* Khung tròn bọc huy hiệu tạo điểm nhấn huy chương trang trọng */}
        <Box className="relative w-24 h-24 rounded-full bg-white shadow-md flex items-center justify-center border border-amber-100/50 mb-5">
          <TierBadge tierName={tierName} size={76} />
        </Box>

        {/* Tiêu đề chúc mừng căn chỉnh thẳng hàng gọn gàng */}
        <Text className="text-[17px] font-black text-amber-500 uppercase tracking-wider mb-2 select-none">
          Chúc Mừng Thăng Cấp!
        </Text>

        {/* Nội dung chi tiết danh hiệu mới */}
        <Text className="text-[13px] text-slate-400 leading-relaxed mb-6 max-w-[240px] select-none">
          Bạn đã xuất sắc vượt qua các thử thách và chính thức đạt danh hiệu:
          <span className="block mt-2 font-black text-slate-800 text-lg uppercase tracking-wide">
            {tierName}
          </span>
        </Text>

        {/* Cụm nút hành động được thiết kế bo tròn tinh tế */}
        <Box className="flex flex-col gap-2.5 w-full">
          <button
            onClick={onClose}
            className="w-full py-3.5 rounded-2xl bg-amber-500 text-white font-black text-sm active:scale-[0.97] transition-all duration-150 shadow-md shadow-amber-500/10"
          >
            Tuyệt vời!
          </button>

          <button
            onClick={() => {
              onClose();
              navigate("/leaderboard");
            }}
            className="w-full py-3 rounded-2xl bg-white text-slate-500 font-extrabold text-sm active:scale-[0.97] transition-all duration-150 border border-slate-100"
          >
            Xem bảng xếp hạng
          </button>
        </Box>
      </Box>
    </Modal>
  );
};

export default LevelUpModal;
