import { Page, Box, Text } from "zmp-ui";
import { useParams, useNavigate } from "react-router-dom";
import { mockCourses } from "@/mock/data";
import PageHeader from "@/components/common/ui/PageHeader";
import { designSystem } from "@/constants/designSystem";
import {
  RiBookOpenFill,
  RiQuestionAnswerFill,
  RiArrowRightSLine,
  RiInformationLine,
  RiVideoFill,
  RiGamepadFill,
} from "@remixicon/react";
import { t } from "@/i18n";
import {
  useDevModal,
  DevModalComponent,
} from "@/components/common/modals/useDevModal";
import { DesignedBy, ZoomableImage } from "@/components/common";
import { useEffect } from "react";
import { TourService } from "@/services/TourService";

const CourseHubPage = () => {
  const { courseIndex } = useParams();

  const navigate = useNavigate();
  const idx = parseInt(courseIndex || "0");
  const topic = mockCourses[idx];

  const { visible, showDevModal, hideDevModal } = useDevModal();

  useEffect(() => {
    TourService.start("course-hub");
  }, []);

  const HubCard = ({
    id,
    title,
    subtitle,
    icon: Icon,
    onClick,
    color,
  }: any) => (
    <Box
      id={id}
      onClick={onClick}
      className="bg-white rounded-2xl p-4 flex items-center gap-4 active:scale-[0.97] transition-all cursor-pointer"
      style={{
        boxShadow: designSystem.elevation.md,
        border: `1px solid ${designSystem.colors.gray[100]}`,
      }}
    >
      <Box
        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}15` }}
      >
        <Icon size={24} color={color} />
      </Box>
      <Box className="flex-1">
        <Text
          className="font-bold text-[15px] leading-tight mb-0.5"
          style={{ color: designSystem.colors.brand.primary }}
        >
          {title}
        </Text>
        <Text className="text-[12px] text-gray-400 leading-snug">
          {subtitle}
        </Text>
      </Box>
      <RiArrowRightSLine size={20} className="text-gray-300" />
    </Box>
  );

  if (!topic) {
    return (
      <Page>
        <PageHeader
          title={t("common.notFound")}
          showBackIcon
          onBackClick={() => navigate("/courses")}
        />
        <Box className="p-4 text-center">
          {t("courses.hub.topicNotFoundDesc")}
        </Box>
      </Page>
    );
  }

  return (
    <Page
      className="flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.background.secondary }}
    >
      <PageHeader
        title={topic.title.split(":")[0] || t("common.practice")}
        showBackIcon
        onBackClick={() => navigate("/courses")}
        backgroundColor={designSystem.colors.background.primary}
        textColor={designSystem.colors.text.primary}
      />

      <Box className="flex-1 overflow-y-auto px-4 pb-24 no-scrollbar">
        {/* Hub Hero */}
        <Box
          id="tour-course-hub-hero"
          className="mt-6 relative overflow-hidden shadow-2xl group active:scale-[0.98] transition-all duration-300"
          style={{
            height: "200px",
            borderRadius: designSystem.borderRadius.xl,
          }}
        >
          <ZoomableImage
            src={topic.thumbnail}
            alt={topic.title}
            className="w-full h-full object-cover"
          />
          <Box className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/40 to-transparent pointer-events-none" />

          <Box className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
            <Box className="bg-white/20 backdrop-blur-md px-2 py-1 rounded-lg border border-white/30">
              <Text className="text-white text-[10px] font-bold uppercase tracking-wider">
                {topic.source}
              </Text>
            </Box>
          </Box>

          <Box className="absolute bottom-6 left-6 right-6 pointer-events-none">
            <Text className="text-white font-extrabold text-xl leading-tight drop-shadow-sm">
              {topic.title}
            </Text>
          </Box>
        </Box>

        <Box className="mt-8 mb-4 px-1 flex items-center justify-between">
          <Text className="text-[11px] font-black uppercase text-gray-400 tracking-[0.15em]">
            {t("courses.hub.selectCategory")}
          </Text>
          <RiInformationLine size={14} className="text-gray-300" />
        </Box>

        <Box className="flex flex-col gap-4">
          <HubCard
            id="tour-course-hub-theory"
            title={t("courses.hub.theoryTitle")}
            subtitle={t("courses.hub.theoryDesc")}
            icon={RiBookOpenFill}
            color={designSystem.colors.brand.blue}
            onClick={() => navigate(`/courses/${idx}/lessons`)}
          />
          <HubCard
            id="tour-course-hub-practice"
            title={t("courses.hub.practiceTitle")}
            subtitle={t("courses.hub.practiceDesc")}
            icon={RiQuestionAnswerFill}
            color="#F59E0B" // Amber-500 from designSystem logic
            onClick={() => navigate(`/courses/${idx}/practice`)}
          />
          <HubCard
            title={t("courses.hub.videoTitle")}
            subtitle={t("courses.hub.videoDesc")}
            icon={RiVideoFill}
            color="#EF4444" // Red-500
            onClick={showDevModal}
          />
          <HubCard
            title={t("courses.hub.interactiveTitle")}
            subtitle={t("courses.hub.interactiveDesc")}
            icon={RiGamepadFill}
            color="#8B5CF6" // Purple-500
            onClick={showDevModal}
          />
        </Box>

        <DesignedBy />
      </Box>

      {/* Dev Modal */}
      <DevModalComponent visible={visible} onClose={hideDevModal} />
    </Page>
  );
};

export default CourseHubPage;
