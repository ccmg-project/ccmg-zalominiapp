import { Page, Box } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { mockCourses } from "@/mock/data";
import CourseCard from "@/components/course/CourseCard";
import { PageHeader, DesignedBy } from "@/components/common";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useScrollRestoration } from "@/hooks/useScrollRestoration";
import { useEffect } from "react";
import { TourService } from "@/services/TourService";

const CourseSelectionPage = () => {
  const navigate = useNavigate();
  const { scrollContainerRef: scrollRef, handleScroll } = useScrollToTop(300);
  const { savePosition } = useScrollRestoration(
    "course-selection",
    scrollRef as React.RefObject<HTMLElement>,
  );

  useEffect(() => {
    TourService.start("course-selection");
  }, []);

  // Filter for RETSAT topics (Chuyên đề 1-16)
  const topics = mockCourses.filter((c) => c.source === "Gresa");

  return (
    <Page
      className="flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      <PageHeader
        title={t("courses.practiceTitle")}
        showBackIcon={true}
        onBackClick={() => navigate("/")}
        backgroundColor={designSystem.colors.background.primary}
      />

      <Box
        ref={scrollRef as any}
        onScroll={(e) => {
          handleScroll(e);
          savePosition();
        }}
        id="tour-course-selection-list"
        className="flex-1 overflow-y-auto px-4 py-4 pb-20 no-scrollbar"
      >
        <Box className="grid grid-cols-1 gap-4">
          {topics.map((topic, index) => (
            <Box key={index} className="tour-course-card">
              <CourseCard
                course={topic}
                onClick={() => {
                  const globalIndex = mockCourses.findIndex(
                    (c) => c.title === topic.title && c.source === topic.source,
                  );
                  navigate(`/courses/${globalIndex}`);
                }}
              />
            </Box>
          ))}
        </Box>
        <DesignedBy />
      </Box>
    </Page>
  );
};

export default CourseSelectionPage;
