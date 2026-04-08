import { Page, Box, Text } from "zmp-ui";
import { useParams, useNavigate } from "react-router-dom";
import { mockCourses } from "@/mock/data";
import PageHeader from "@/components/common/PageHeader";
import { designSystem } from "@/constants/designSystem";
import { RiBookOpenFill, RiQuestionAnswerFill } from "@remixicon/react";
import { t } from "@/i18n";

const CourseHubPage = () => {
  const { courseIndex } = useParams();
  const navigate = useNavigate();
  const idx = parseInt(courseIndex || "0");
  const topic = mockCourses[idx];

  const HubCard = ({ title, subtitle, icon: Icon, onClick, color }: any) => (
    <Box 
      onClick={onClick}
      className="bg-white rounded-2xl p-5 flex items-center gap-4 shadow-sm active:scale-[0.98] transition-all border border-gray-50"
    >
      <Box 
        className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}15` }}
      >
        <Icon size={28} color={color} />
      </Box>
      <Box className="flex-1">
        <Text className="font-bold text-base mb-0.5" style={{ color: designSystem.colors.text.primary }}>
          {title}
        </Text>
        <Text className="text-xs text-gray-400 leading-snug">
          {subtitle}
        </Text>
      </Box>
    </Box>
  );

  if (!topic) {
    return (
      <Page>
        <PageHeader title={t("common.notFound")} showBackIcon onBackClick={() => navigate("/courses")} />
        <Box className="p-4 text-center">{t("courses.hub.topicNotFoundDesc")}</Box>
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
      
      <Box className="flex-1 overflow-y-auto px-4 py-6 no-scrollbar">
        {/* Hub Hero */}
        <Box className="rounded-3xl overflow-hidden mb-8 h-48 relative shadow-lg">
          <img 
            src={topic.thumbnail} 
            alt={topic.title} 
            className="w-full h-full object-cover" 
          />
          <Box className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <Box className="absolute bottom-0 left-0 right-0 p-6">
            <Text className="text-white font-bold text-xl leading-tight">
              {topic.title}
            </Text>
          </Box>
        </Box>

        <Text className="text-xs font-black uppercase text-gray-400 tracking-widest mb-4 px-1">
          {t("courses.hub.selectCategory")}
        </Text>

        <Box className="flex flex-col gap-4">
          <HubCard 
            title={t("courses.hub.theoryTitle")}
            subtitle={t("courses.hub.theoryDesc")}
            icon={RiBookOpenFill} 
            color={designSystem.colors.brand.interactive}
            onClick={() => navigate(`/courses/${idx}/lessons`)}
          />
          <HubCard 
            title={t("courses.hub.practiceTitle")}
            subtitle={t("courses.hub.practiceDesc")}
            icon={RiQuestionAnswerFill} 
            color="#FF9500" 
            onClick={() => navigate(`/courses/${idx}/practice`)}
          />
        </Box>

        {/* Info label at bottom */}
        <Box className="mt-12 text-center px-8 opacity-40">
           <Text className="text-[10px] italic">
             {t("courses.hub.footerInfo")}
           </Text>
        </Box>
      </Box>
    </Page>
  );
};

export default CourseHubPage;
