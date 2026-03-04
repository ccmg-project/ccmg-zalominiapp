import React from "react";
import TabBar from "@/components/common/TabBar";
import type { TabItem } from "@/components/common/TabBar";

export type ExamCategory = "CO_SO" | "CHUYEN_MON";

interface ExamTabBarProps {
  activeTab: ExamCategory;
  onTabChange: (tab: ExamCategory) => void;
}

const EXAM_TABS: TabItem<ExamCategory>[] = [
  { key: "CO_SO", label: "Cơ sở" },
  { key: "CHUYEN_MON", label: "Chuyên môn" },
];

export const ExamTabBar: React.FC<ExamTabBarProps> = ({
  activeTab,
  onTabChange,
}) => (
  <TabBar
    tabs={EXAM_TABS}
    activeTab={activeTab}
    onTabChange={onTabChange}
  />
);
