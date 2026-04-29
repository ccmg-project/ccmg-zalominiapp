import React from "react";
import { Box } from "zmp-ui";

/**
 * Skeleton placeholder cho CourseCard
 * Giữ nguyên aspect-ratio aspect-[2/1] giống card thật
 */
const CourseCardSkeleton: React.FC = () => (
  <Box className="relative w-full aspect-[2/1] rounded-2xl overflow-hidden shadow-lg mb-3">
    {/* Shimmer effect */}
    <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
    {/* Giả lập badge góc trên trái */}
    <div className="absolute top-3 left-3 w-12 h-5 rounded-md bg-gray-300/60" />
    {/* Giả lập text góc dưới */}
    <div className="absolute bottom-4 left-4 right-4 space-y-2">
      <div className="h-4 bg-gray-300/60 rounded w-3/4" />
      <div className="h-3 bg-gray-300/40 rounded w-1/2" />
    </div>
  </Box>
);

export default CourseCardSkeleton;
