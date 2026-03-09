import React, { useState, useMemo, useEffect } from "react";
import { Box, Text } from "zmp-ui";
import { TabSwitch, Tab, SectionHeader } from "@/components/common";
import CourseCard from "@/components/course/CourseCard";
import { mockCourses } from "@/mock/data";
import { IoFilterOutline } from "react-icons/io5";
import CourseFilter, { FilterState } from "@/components/course/CourseFilter";
import { t } from "@/i18n";

interface CourseSectionProps {
  onViewAll?: () => void;
  onCourseClick?: (courseTitle: string) => void;
}

const CourseSection: React.FC<CourseSectionProps> = ({ onCourseClick }) => {
  // Filter visibility state
  const [filterVisible, setFilterVisible] = useState(false);

  // Advanced Filter State
  const [filters, setFilters] = useState<FilterState>({
    source: "All",
    price: [],
    level: [],
    mode: [],
    language: [],
  });

  // Get unique sources for Tabs
  const sources = useMemo(() => {
    const uniqueSources = Array.from(
      new Set(mockCourses.map((c) => c.source).filter(Boolean)),
    ) as string[];
    return uniqueSources.length > 0 ? uniqueSources : ["All"];
  }, []);

  // Sync active source tab with filter state
  const [activeTab, setActiveTab] = useState<string>(sources[0] || "All");

  // If filter source changes, update tab
  useEffect(() => {
    if (filters.source !== "All" && sources.includes(filters.source)) {
      setActiveTab(filters.source);
    }
  }, [filters.source, sources]);

  // If Tab changes, update filter source
  const handleTabChange = (key: string) => {
    setActiveTab(key);
    setFilters((prev) => ({ ...prev, source: key }));
  };

  // Create tabs
  const tabs: Tab[] = sources.map((src) => ({
    key: src,
    label: src === "All" ? t("courses.filter.all") : src,
  }));

  // MAIN FILTERING LOGIC
  const activeCourses = useMemo(() => {
    return mockCourses.filter((c) => {
      // 1. Source
      if (filters.source !== "All" && c.source !== filters.source) return false;

      // 2. Price
      if (filters.price.length > 0) {
        const isFree = c.price === "Miễn phí";
        const wantsFree = filters.price.includes("Free");
        const wantsPaid = filters.price.includes("Paid");

        if (wantsFree && !wantsPaid && !isFree) return false;
        if (wantsPaid && !wantsFree && isFree) return false;
      }

      // 3. Level
      if (filters.level.length > 0 && !filters.level.includes(c.level || ""))
        return false;

      // 4. Learning Mode
      if (
        filters.mode.length > 0 &&
        !filters.mode.includes(c.learningMode || "")
      )
        return false;

      // 5. Language
      if (
        filters.language.length > 0 &&
        !filters.language.includes(c.language || "")
      )
        return false;

      return true;
    });
  }, [filters]);

  return (
    <Box className="mt-6 px-4 pb-10">
      {/* Header with Filter Icon */}
      <SectionHeader
        title={t("courses.title")}
        rightElement={
          <div
            onClick={() => setFilterVisible(true)}
            className="p-2 rounded-full bg-[#C8D9E6] text-[#202244] active:bg-[#B8C9D6] transition-colors cursor-pointer"
          >
            <IoFilterOutline size={20} />
          </div>
        }
      />

      <Box className="mt-2">
        <TabSwitch
          tabs={tabs}
          activeTab={activeTab}
          onChange={handleTabChange}
        />
      </Box>

      {/* Course Grid */}
      <Box className="mt-5 grid grid-cols-1 gap-3">
        {activeCourses.length > 0 ? (
          activeCourses.map((course, index) => (
            <CourseCard
              key={`${course.title}-${index}`}
              course={course}
              onClick={() => onCourseClick?.(course.title)}
            />
          ))
        ) : (
          <Box className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-300">
            <Text className="text-gray-400 mb-2">
              {t("courses.noCoursesFound")}
            </Text>
            <Text
              className="text-blue-500 text-sm font-medium cursor-pointer"
              onClick={() => {
                setFilters({
                  source: "All",
                  price: [],
                  level: [],
                  mode: [],
                  language: [],
                });
                if (sources.length > 0) setActiveTab(sources[0]);
              }}
            >
              {t("courses.clearFilters")}
            </Text>
          </Box>
        )}
      </Box>

      {/* Filter Sidebar */}
      <CourseFilter
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        initialFilters={filters}
        onApply={(newFilters) => {
          setFilters(newFilters);
        }}
        onReset={() => {
          setFilters({
            source: "All",
            price: [],
            level: [],
            mode: [],
            language: [],
          });
          if (sources.length > 0) setActiveTab(sources[0]);
        }}
      />
    </Box>
  );
};

export default CourseSection;
