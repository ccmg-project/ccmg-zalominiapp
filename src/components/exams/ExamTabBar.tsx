import TabBar from "@/components/common/ui/TabBar";
import { Box } from "zmp-ui";
import type { TabItem } from "@/components/common/ui/TabBar";
import { t } from "@/i18n";

export type ExamCategory = "CO_SO" | "CHUYEN_MON";

interface ExamTabBarProps {
  activeTab: ExamCategory;
  onTabChange: (tab: ExamCategory) => void;
}

export const ExamTabBar: React.FC<ExamTabBarProps> = ({
  activeTab,
  onTabChange,
}) => {
  const tabs: TabItem<ExamCategory>[] = [
    { key: "CO_SO", label: t("exams.tabs.CO_SO") },
    { key: "CHUYEN_MON", label: t("exams.tabs.CHUYEN_MON") },
  ];

  return (
    <Box id="tour-exam-tabs">
      <TabBar tabs={tabs} activeTab={activeTab} onTabChange={onTabChange} />
    </Box>
  );
};
