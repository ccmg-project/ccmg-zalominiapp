import React from "react";
import { Box, Text } from "zmp-ui";
import { IoLocationOutline } from "react-icons/io5";
import api from "zmp-sdk";
import { Course } from "@/types/Course";

interface CourseCardProps {
  course: Course;
  onClick?: () => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, onClick }) => {
  const handleCardClick = () => {
    if (course.link) {
      api.openWebview({
        url: course.link,
        config: { style: "bottomSheet" },
      });
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <Box
      onClick={handleCardClick}
      className="relative w-full aspect-[2/1] rounded-2xl overflow-hidden shadow-lg cursor-pointer group"
    >
      {/* Background Image */}
      <img
        src={course.thumbnail}
        alt={course.title}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* Source Badge (Top Left) */}
      {course.source && (
        <Box className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg">
          <Text className="text-white text-[10px] font-bold tracking-wide uppercase">
            {course.source}
          </Text>
        </Box>
      )}

      {/* Gradient Overlay */}
      <Box className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

      {/* Content Overlay (Bottom) */}
      <Box className="absolute bottom-0 left-0 right-0 p-4">
        {/* Category (Optional) */}
        {course.category && (
          <Text className="text-[#C8D9E6] text-[10px] font-bold uppercase mb-1 tracking-wider">
            {course.category}
          </Text>
        )}

        <Text className="text-white font-bold text-[16px] leading-snug mb-2 line-clamp-2">
          {course.title}
        </Text>

        <Box className="flex items-center justify-between mt-1">
          <Box className="flex items-center gap-3 text-gray-300 text-[11px]">
            {/* Mode */}
            {course.learningMode && (
              <Box className="flex items-center gap-1">
                <IoLocationOutline size={12} />
                <span>{course.learningMode}</span>
              </Box>
            )}
            {/* Level */}
            {course.level && (
              <Box className="flex items-center gap-1">
                {course.learningMode && (
                  <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                )}
                <span>{course.level}</span>
              </Box>
            )}
            {/* Lessons */}
            {course.lessons && (
              <Box className="flex items-center gap-1">
                {(course.learningMode || course.level) && (
                  <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                )}
                <span>{course.lessons} bài học</span>
              </Box>
            )}
            {/* Language */}
            {course.language && (
              <Box className="flex items-center gap-1">
                {(course.learningMode || course.level || course.lessons) && (
                  <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                )}
                <span>{course.language}</span>
              </Box>
            )}
          </Box>
          {course.price && (
            <Text className="text-[#C8D9E6] font-bold text-[14px] bg-white/10 px-2 py-1 rounded-lg backdrop-blur-sm">
              {course.price}
            </Text>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default CourseCard;
