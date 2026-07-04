import React from "react";
import { Box, Text } from "zmp-ui";
import { useLearningStreak } from "@/hooks/useLearningStreak";
import { RiFireFill, RiGift2Fill } from "@remixicon/react";

// Hàm tính điểm thưởng hiển thị của một ngày cụ thể (ngày thường +10đ, ngày mốc thưởng riêng điểm thưởng mốc để tránh nhầm lẫn)
const getDayReward = (day: number): number => {
  if (day === 3) return 50;
  if (day === 7) return 150;
  if (day === 15) return 300;
  if (day === 30) return 700;
  return 10;
};

// Hàm lấy điểm thưởng của từng mốc để hiển thị trong câu gợi ý
const getMilestoneReward = (milestone: number): number => {
  if (milestone === 3) return 50;
  if (milestone === 7) return 150;
  if (milestone === 15) return 300;
  if (milestone === 30) return 700;
  return 0;
};

// Interface cho component ô ngày chuyên cần
interface StreakDayCardProps {
  day: number;
  currentStreak: number;
  isTodayDone: boolean;
}

const StreakDayCard: React.FC<StreakDayCardProps> = ({
  day,
  currentStreak,
  isTodayDone,
}) => {
  const isCompleted = day < currentStreak || (day === currentStreak && isTodayDone);
  const isCurrent = day === currentStreak && !isTodayDone;
  const isMilestone = day === 3 || day === 7 || day === 15 || day === 30;
  const rewardPoints = getDayReward(day);

  return (
    <Box
      className={`flex-1 flex flex-col items-center py-2 px-1 rounded-xl border transition-all duration-300 ${
        isCompleted
          ? "bg-orange-50/20 border-orange-100/50 text-orange-600"
          : isCurrent
            ? "bg-amber-50/20 border-dashed border-amber-250 text-amber-755 scale-[1.03] shadow-sm shadow-amber-50"
            : "bg-slate-50/30 border-slate-100/50 text-slate-400"
      }`}
    >
      {/* Tiêu đề ngày học */}
      <Text
        className={`text-[9px] font-bold uppercase tracking-wider mb-1.5 ${
          isCurrent ? "text-amber-650 font-extrabold" : isCompleted ? "text-orange-500" : "text-slate-400"
        }`}
      >
        N.{day}
      </Text>

      {/* Biểu tượng trạng thái ngày học bọc trong hình tròn */}
      <Box className="my-1">
        <Box
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
            isCompleted
              ? "bg-gradient-to-tr from-orange-400 to-amber-500 shadow-sm shadow-orange-200/60"
              : isCurrent
                ? "bg-amber-50 border border-amber-200 animate-pulse"
                : "bg-slate-100"
          }`}
        >
          {isCompleted ? (
            <RiFireFill size={16} className="text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.1)]" />
          ) : isMilestone ? (
            <RiGift2Fill
              size={16}
              className={isCurrent ? "text-amber-500 animate-bounce" : "text-slate-400"}
            />
          ) : (
            <RiFireFill
              size={16}
              className={isCurrent ? "text-amber-500" : "text-slate-350"}
            />
          )}
        </Box>
      </Box>

      {/* Điểm thưởng của ngày */}
      <Text
        className={`text-[9px] font-black mt-1 ${
          isCompleted
            ? "text-orange-600"
            : isCurrent
              ? "text-amber-650"
              : "text-slate-500"
        }`}
      >
        +{rewardPoints}đ
      </Text>
    </Box>
  );
};

interface MilestoneNodeProps {
  milestone: number;
  currentStreak: number;
  nextMilestone: number | null;
}

const MilestoneNode: React.FC<MilestoneNodeProps> = ({
  milestone,
  currentStreak,
  nextMilestone,
}) => {
  const isMilestoneReached = currentStreak >= milestone;
  const isNext = nextMilestone === milestone;
  const reward = getMilestoneReward(milestone);

  return (
    <Box className="flex flex-col items-center relative">
      {/* Vòng tròn mốc số ngày */}
      <Box
        className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black border transition-all duration-300 ${
          isMilestoneReached
            ? "bg-orange-500 border-orange-600 text-white shadow-sm shadow-orange-100"
            : isNext
              ? "bg-white border-orange-400 text-orange-600 scale-110 shadow-sm animate-pulse"
              : "bg-white border-slate-200 text-slate-400"
        }`}
      >
        {isMilestoneReached ? "✓" : milestone}
      </Box>
      
      {/* Số điểm thưởng của mốc */}
      <Text
        className={`text-[9px] font-black mt-1.5 leading-none ${
          isMilestoneReached
            ? "text-orange-600"
            : isNext
              ? "text-orange-500 font-extrabold"
              : "text-slate-400"
        }`}
      >
        +{reward}đ
      </Text>
      <Text className="text-[8px] text-slate-400 font-bold leading-none mt-1">
        Mốc {milestone} ngày
      </Text>
    </Box>
  );
};

export const DailyStreakBoard: React.FC = () => {
  const { streak, loading } = useLearningStreak();

  if (loading) {
    return (
      <Box className="mx-4 my-2 p-4 rounded-2xl bg-white shadow-sm animate-pulse">
        <Box className="h-5 w-32 bg-slate-200 rounded mb-4" />
        <Box className="flex justify-between gap-2">
          {Array.from({ length: 7 }).map((_, idx) => (
            <Box key={idx} className="flex-1 h-16 bg-slate-100 rounded-lg" />
          ))}
        </Box>
      </Box>
    );
  }

  // Trả về null nếu không tải được dữ liệu streak
  if (!streak) return null;

  const currentStreak = streak.currentStreakDays;
  const isTodayDone = streak.todayCompleted;

  // Tính toán chỉ số chu kỳ để hiển thị đúng số ngày tích lũy lũy tiến
  const cycleIndex = Math.floor((Math.max(1, currentStreak) - 1) / 7);
  const startDay = cycleIndex * 7 + 1;
  const days = Array.from({ length: 7 }, (_, i) => startDay + i);

  // Tính toán phần trăm thanh tiến trình mượt mà nối giữa các mốc lớn
  const getProgressPercent = (): number => {
    if (currentStreak < 3) return 0;
    if (currentStreak >= 30) return 100;

    if (currentStreak >= 3 && currentStreak < 7) {
      const ratio = (currentStreak - 3) / (7 - 3);
      return ratio * 33.3;
    }
    if (currentStreak >= 7 && currentStreak < 15) {
      const ratio = (currentStreak - 7) / (15 - 7);
      return 33.3 + ratio * 33.3;
    }
    if (currentStreak >= 15 && currentStreak < 30) {
      const ratio = (currentStreak - 15) / (30 - 15);
      return 66.6 + ratio * 33.3;
    }
    return 0;
  };

  return (
    <Box className="mx-4 my-2 p-4 rounded-2xl bg-white shadow-sm border border-slate-50">
      {/* Tiêu đề bảng chuyên cần */}
      <Box className="flex items-center justify-between mb-3.5">
        <Box className="flex items-center gap-1.5">
          <RiFireFill size={18} className="text-orange-500 animate-pulse" />
          <Text className="font-bold text-sm text-slate-800">
            Chuyên Cần Mỗi Ngày
          </Text>
        </Box>
        <Box className="bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100 flex items-center gap-0.5">
          <Text className="text-[10px] font-black text-orange-600">
            CHUỖI: {currentStreak} NGÀY
          </Text>
        </Box>
      </Box>

      {/* Lưới hiển thị 7 ngày chuyên cần của chu kỳ */}
      <Box className="flex justify-between gap-1.5">
        {days.map((day) => (
          <StreakDayCard
            key={day}
            day={day}
            currentStreak={currentStreak}
            isTodayDone={isTodayDone}
          />
        ))}
      </Box>

      {/* Lộ trình mốc thưởng lớn (Milestone Stepper) tích lũy 30 ngày */}
      <Box className="mt-5 pt-4 border-t border-slate-50">
        <Text className="font-bold text-[11px] text-slate-500 mb-4 block">
          Các Mốc Nhận Thưởng
        </Text>
        <Box className="relative flex items-center justify-between px-2.5">
          {/* Đường thanh tiến trình xám làm nền */}
          <Box className="absolute left-5 right-5 top-[14px] h-[3px] -z-10 bg-slate-100 rounded-full" />
          
          {/* Đường thanh tiến trình cam sáng biểu thị tiến độ thực tế */}
          <Box 
            className="absolute left-5 top-[14px] h-[3px] -z-10 bg-orange-400 rounded-full transition-all duration-500" 
            style={{ width: `calc(${getProgressPercent()}% - ${getProgressPercent() > 0 ? 10 : 0}px)` }}
          />

          {/* Render các mốc */}
          {[3, 7, 15, 30].map((milestone) => (
            <MilestoneNode
              key={milestone}
              milestone={milestone}
              currentStreak={currentStreak}
              nextMilestone={streak.nextMilestone}
            />
          ))}
        </Box>
      </Box>

      {/* Hiển thị kỷ lục chuỗi học tập tốt nhất ở chân bảng */}
      {streak.longestStreakDays > 0 && (
        <Box className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-center">
          <Text className="text-[10px] text-slate-400 font-bold">
            🏆 Kỷ lục chuỗi tốt nhất: <span className="text-orange-500 font-black">{streak.longestStreakDays} ngày liên tiếp</span>
          </Text>
        </Box>
      )}
    </Box>
  );
};

export default DailyStreakBoard;
