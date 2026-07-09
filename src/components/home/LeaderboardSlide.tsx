import { LeaderboardItem } from "@/api/rankingApi";
import { RiTrophyFill, RiVipCrown2Fill } from "@remixicon/react";
import React from "react";
import { Box, Text } from "zmp-ui";

interface ILeaderboardSlideProps {
  rankings: LeaderboardItem[];
  onRedirect: () => void;
  loading?: boolean;
}

// Component hiển thị slide top 5 
const LeaderboardSlide: React.FC<ILeaderboardSlideProps> = ({
  rankings,
  onRedirect,
  loading = false,
}) => {
  return (
    <Box
      onClick={onRedirect}
      className="relative w-full h-full bg-gradient-to-br from-[#070D19] via-[#0E172A] to-[#1A2E56] p-4 flex items-center justify-between text-white select-none cursor-pointer overflow-hidden"
    >
      {/* Các vòng tròn phát sáng hiệu ứng mờ nhạt sang trọng */}
      <div className="absolute -left-10 -top-10 w-48 h-48 rounded-full bg-amber-500/[0.12] blur-3xl pointer-events-none" />
      <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-blue-500/[0.12] blur-3xl pointer-events-none" />
      <div className="absolute left-1/3 top-1/3 w-32 h-32 rounded-full bg-indigo-500/[0.08] blur-3xl pointer-events-none" />

      {/* Cột bên trái hiển thị tiêu đề và nút kêu gọi hành động */}
      <Box className="w-[36%] flex flex-col justify-center h-full py-0.5 z-10 relative">
        {/* Biểu tượng cúp chìm nghệ thuật làm nền */}
        <div className="absolute -left-6 -bottom-8 text-amber-500/[0.02] pointer-events-none select-none z-0">
          <RiTrophyFill size={100} />
        </div>

        <Box className="z-10">
          <Box className="flex items-center gap-1.5 mb-0.5">
            {/* <RiVipCrown2Fill
              size={13}
              className="text-amber-400 animate-pulse"
            /> */}
            <Text className="text-[10px] text-amber-400 font-extrabold uppercase tracking-widest">
              Bảng Vàng
            </Text>
          </Box>
          <Text className="text-lg text-left font-black bg-gradient-to-r from-white via-white to-amber-200 bg-clip-text text-transparent leading-none uppercase tracking-wide">
            Top 5 Học viên xuất sắc nhất
          </Text>
        </Box>
      </Box>

      {/* Cột bên phải hiển thị danh sách top 5 học viên với phân cấp thứ hạng */}
      <Box className="w-[60%] flex flex-col gap-1.5 justify-center z-10">
        {loading ? (
          // Hiển thị 5 dòng skeleton mượt mà trong lúc tải dữ liệu
          Array.from({ length: 5 }).map((_, idx) => (
            <Box
              key={`skeleton-${idx}`}
              className="flex items-center justify-between border border-white/[0.03] rounded-xl px-2.5 py-1 bg-white/[0.01] animate-pulse"
            >
              <Box className="flex items-center gap-2 w-full">
                <span className="w-4 h-4 rounded-full bg-white/10 shrink-0" />
                <span className="w-5 h-5 rounded-full bg-white/10 shrink-0" />
                <span className="h-2 bg-white/10 rounded w-[60px]" />
              </Box>
              <span className="h-2 bg-white/10 rounded w-[30px] shrink-0" />
            </Box>
          ))
        ) : (
          rankings.map((user, idx) => {
            const isTop1 = idx === 0;
            const isTop2 = idx === 1;
            const isTop3 = idx === 2;

            return (
              <Box
                key={`${user.displayName}-${idx}`}
                className={`flex items-center justify-between border rounded-xl px-2.5 py-1 transition-all duration-150 ${
                  isTop1
                    ? "bg-gradient-to-r from-amber-400/[0.08] via-amber-400/[0.03] to-transparent border-amber-400/30 shadow-md shadow-amber-500/[0.02]"
                    : isTop2
                      ? "bg-white/[0.04] border-slate-400/20"
                      : isTop3
                        ? "bg-white/[0.03] border-amber-700/20"
                        : "bg-white/[0.01] border-white/[0.03] opacity-80"
                }`}
              >
                <Box className="flex items-center gap-2 min-w-0">
                  {/* Thứ hạng với huy hiệu màu sắc nổi bật cho top 3 */}
                  <span
                    className={`text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center shrink-0 shadow-inner ${
                      isTop1
                        ? "bg-gradient-to-br from-yellow-300 to-amber-500 text-slate-900"
                        : isTop2
                          ? "bg-gradient-to-br from-slate-200 to-slate-400 text-slate-900"
                          : isTop3
                            ? "bg-gradient-to-br from-amber-600 to-amber-800 text-white"
                            : "text-slate-400 bg-white/5 border border-white/5"
                    }`}
                  >
                    {idx + 1}
                  </span>

                  <Box className="relative shrink-0">
                    <img
                      src={user.avatar}
                      className={`w-5 h-5 rounded-full object-cover shrink-0 ${
                        isTop1
                          ? "border border-amber-400"
                          : isTop2
                            ? "border border-slate-300"
                            : "border border-white/10"
                      }`}
                      alt={user.displayName}
                    />
                    {/* Biểu tượng vương miện nhỏ đậu trên avatar của Top 1 */}
                    {isTop1 && (
                      <div className="absolute -top-[10px] left-1/2 -translate-x-1/2 flex justify-center w-4">
                        <RiVipCrown2Fill
                          size={10}
                          className="text-amber-400 drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]"
                        />
                      </div>
                    )}
                  </Box>

                  <Text
                    className={`text-[11px] truncate max-w-[85px] ${
                      isTop1
                        ? "font-extrabold text-amber-200"
                        : "font-bold text-white"
                    }`}
                  >
                    {user.displayName}
                  </Text>
                </Box>

                <Text
                  className={`text-[10px] font-black shrink-0 ${
                    isTop1
                      ? "text-amber-400"
                      : isTop2
                        ? "text-slate-300"
                        : "text-amber-300/80"
                  }`}
                >
                  {user.point} pts
                </Text>
              </Box>
            );
          })
        )}
      </Box>
    </Box>
  );
};

export default LeaderboardSlide