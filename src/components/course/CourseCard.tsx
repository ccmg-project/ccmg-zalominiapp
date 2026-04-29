import React, { useState } from "react";
import { Box, Text, Modal } from "zmp-ui";

import api from "zmp-sdk";
import { Course } from "@/types/Course";
import { t } from "@/i18n";
import CustomButton from "@/components/drawer/CustomButton";
import { designSystem } from "@/constants/designSystem";
import {
  RiMapPinLine,
  RiExternalLinkLine,
  RiUser3Line,
  RiCalendarLine,
} from "@remixicon/react";

interface CourseCardProps {
  course: Course;
  onClick?: () => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, onClick }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const handleCardClick = () => {
    if (course.link) {
      setModalVisible(true);
    } else if (onClick) {
      onClick();
    }
  };

  const handleConfirmLink = () => {
    setModalVisible(false);
    if (course.link) {
      api.openWebview({
        url: course.link,
        config: { style: "bottomSheet" },
      });
    }
  };
  return (
    <React.Fragment>
      <Box
        onClick={handleCardClick}
        className="relative w-full aspect-[2/1] rounded-2xl overflow-hidden shadow-lg cursor-pointer group"
      >
        {/* Background Image */}
        {!loaded && (
          <div className="absolute inset-0 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 animate-pulse" />
        )}
        <img
          src={course.thumbnail}
          alt={course.title}
          decoding="async"
          loading="eager"
          className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-105 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
          onLoad={() => setLoaded(true)}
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
            <Text
              style={{ color: designSystem.colors.brand.accent }}
              className="text-[10px] font-bold uppercase mb-1 tracking-wider"
            >
              {course.category}
            </Text>
          )}

          <Text className="text-white font-bold text-[16px] leading-snug mb-1 line-clamp-2">
            {course.title}
          </Text>
          
          {/* Instructor (New) */}
          {course.instructor && (
            <Box className="flex items-center gap-1.5 text-gray-300 mb-2">
              <RiUser3Line size={14} style={{ color: designSystem.colors.brand.accent }} />
              <Text className="text-[11px] font-medium italic opacity-90">
                {course.instructor}
              </Text>
            </Box>
          )}

          <Box className="flex items-center justify-between mt-1 gap-4">
            <Box className="flex flex-wrap items-center gap-x-3 gap-y-1 text-gray-300 text-[11px] overflow-hidden">
              {/* Start Date (New) */}
              {course.startDate && (
                <Box className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                  <RiCalendarLine size={12} />
                  <span>{course.startDate}</span>
                </Box>
              )}
              {/* Mode */}
              {course.learningMode && (
                <Box className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                  {course.startDate && (
                    <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                  )}
                  <RiMapPinLine size={12} />
                  <span>{course.learningMode}</span>
                </Box>
              )}
              {/* Level */}
              {course.level && (
                <Box className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                  {course.learningMode && (
                    <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                  )}
                  <span>{course.level}</span>
                </Box>
              )}
              {/* Lessons */}
              {typeof course.lessons === "number" && (
                <Box className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                  {(course.learningMode || course.level) && (
                    <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                  )}
                  <span>
                    {course.lessons} {t("courses.lessons")}
                  </span>
                </Box>
              )}
              {/* Language */}
              {course.language && (
                <Box className="flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                  {(course.learningMode || course.level || course.lessons) && (
                    <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                  )}
                  <span>{course.language}</span>
                </Box>
              )}
            </Box>
            {course.price && (
              <Box className="flex-shrink-0">
                <Text
                  style={{ color: designSystem.colors.brand.accent }}
                  className="font-bold text-[14px] bg-white/10 px-2 py-1 rounded-lg backdrop-blur-sm whitespace-nowrap"
                >
                  {course.price}
                </Text>
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mask
        className="premium-modal"
      >
        <Box className="p-4 flex flex-col items-center text-center">
          <Box
            style={{ backgroundColor: designSystem.colors.brand.blueLight }}
            className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
          >
            <RiExternalLinkLine
              size={32}
              style={{ color: designSystem.colors.brand.blue }}
            />
          </Box>
          <Text
            style={{ color: designSystem.colors.brand.primary }}
            className="text-lg font-bold mb-2"
          >
            {t("courses.modal.viewOnWebsite")}
          </Text>
          <Text className="text-gray-500 text-[13px] leading-relaxed mb-6">
            {t("courses.modal.redirecting")}{" "}
            <span
              className="font-bold"
              style={{ color: designSystem.colors.brand.blue }}
            >
              {course.source}
            </span>{" "}
            {t("courses.modal.forDetail")}
            <span
              style={{ color: designSystem.colors.brand.blue }}
              className="font-bold"
            >
              {" "}
              "{course.title}"
            </span>
            .
          </Text>
          <Box className="flex flex-col w-full gap-2">
            <CustomButton
              label={t("courses.modal.continue")}
              onClick={handleConfirmLink}
              style={{ backgroundColor: designSystem.colors.brand.blue }}
              className="!text-white"
            />
            <CustomButton
              label={t("common.back")}
              onClick={() => setModalVisible(false)}
              className="bg-transparent !text-gray-400 shadow-none border-none"
            />
          </Box>
        </Box>
      </Modal>
    </React.Fragment>
  );
};

export default CourseCard;
