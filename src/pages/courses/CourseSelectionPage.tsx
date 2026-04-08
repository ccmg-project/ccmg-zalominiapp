import { Page, Box } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { mockCourses } from "@/mock/data";
import CourseCard from "@/components/course/CourseCard";
import PageHeader from "@/components/common/PageHeader";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";

const CourseSelectionPage = () => {
  const navigate = useNavigate();
  
  // Filter for AutomationLand topics (Chuyên đề 1-16)
  const topics = mockCourses.filter(c => c.source === "AutomationLand");

  return (
    <Page
      className="flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      <PageHeader 
        title={t("courses.practiceTitle")} 
        showBackIcon={false}
        backgroundColor={designSystem.colors.background.primary}
      />
      
      <Box className="flex-1 overflow-y-auto px-4 py-4 pb-24 no-scrollbar">
        <Box className="grid grid-cols-1 gap-4">
          {topics.map((topic, index) => (
            <CourseCard
              key={index}
              course={topic}
              onClick={() => {
                const globalIndex = mockCourses.findIndex(
                  (c) => c.title === topic.title && c.source === topic.source
                );
                navigate(`/courses/${globalIndex}`);
              }}
            />
          ))}
        </Box>
      </Box>
    </Page>
  );
};

export default CourseSelectionPage;
