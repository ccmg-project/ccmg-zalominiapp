import React, { useState } from "react";
import { Box, Sheet, Text } from "zmp-ui";

import CustomButton from "@/components/common/ui/CustomButton";
import { t } from "@/i18n";
import { RiEqualizerLine } from "@remixicon/react";

export type SortFilter = "default" | "latest" | "oldest";
export type StatusFilter = "all" | "completed" | "not_started";

interface ExamFilterProps {
  sortBy: SortFilter;
  onSortChange: (sort: SortFilter) => void;
  statusFilter: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
}

export const ExamFilter: React.FC<ExamFilterProps> = ({
  sortBy,
  onSortChange,
  statusFilter,
  onStatusChange,
}) => {
  const [sheetVisible, setSheetVisible] = useState(false);

  // Pending state — only apply on confirm
  const [pendingSort, setPendingSort] = useState<SortFilter>(sortBy);
  const [pendingStatus, setPendingStatus] =
    useState<StatusFilter>(statusFilter);

  // Count active (non-default) filters for badge
  const activeCount =
    (sortBy !== "default" ? 1 : 0) + (statusFilter !== "all" ? 1 : 0);

  const handleOpen = () => {
    // Sync pending with current
    setPendingSort(sortBy);
    setPendingStatus(statusFilter);
    setSheetVisible(true);
  };

  const handleApply = () => {
    onSortChange(pendingSort);
    onStatusChange(pendingStatus);
    setSheetVisible(false);
  };

  const handleReset = () => {
    setPendingSort("default");
    setPendingStatus("all");
  };

  const sortOptions: { key: SortFilter; label: string }[] = [
    { key: "default", label: t("exams.filter.sort.default") },
    { key: "latest", label: t("exams.filter.sort.latest") },
    { key: "oldest", label: t("exams.filter.sort.oldest") },
  ];

  const statusOptions: { key: StatusFilter; label: string }[] = [
    { key: "all", label: t("exams.filter.status.all") },
    { key: "not_started", label: t("exams.filter.status.not_started") },
    { key: "completed", label: t("exams.filter.status.completed") },
  ];

  return (
    <>
      {/* Trigger Row */}
      <Box
        id="tour-exam-filter"
        className="flex justify-between items-center mb-3"
      >
        <Box className="text-sm font-semibold text-gray-900">
          {t("exams.filter.all")}
        </Box>

        <button
          onClick={handleOpen}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
          style={{
            backgroundColor: activeCount > 0 ? "#1A56DB" : "#F3F4F6",
            color: activeCount > 0 ? "#FFFFFF" : "#374151",
            border: "none",
            cursor: "pointer",
          }}
        >
          <RiEqualizerLine size={13} />
          {t("exams.filter.trigger")}
          {activeCount > 0 && (
            <span
              className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold"
              style={{ backgroundColor: "#FFFFFF", color: "#1A56DB" }}
            >
              {activeCount}
            </span>
          )}
        </button>
      </Box>

      {/* Filter Sheet */}
      <Sheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
        mask
        maskClosable
        swipeToClose
        height="auto"
        style={{ zIndex: 9999 }}
      >
        <Box className="px-4 pt-2 pb-8">
          {/* Sheet Header */}
          <Box className="flex justify-between items-center py-3 mb-2 border-b border-gray-100">
            <Text className="font-bold text-base">
              {t("exams.filter.sheetTitle")}
            </Text>
            <button
              onClick={handleReset}
              className="text-sm"
              style={{
                color: "#1A56DB",
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              {t("exams.filter.reset")}
            </button>
          </Box>

          {/* Sort Section */}
          <Box className="mb-5">
            <Text className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
              {t("exams.filter.sortHeader")}
            </Text>
            <Box className="flex flex-wrap gap-2">
              {sortOptions.map((opt) => {
                const isActive = pendingSort === opt.key;
                return (
                  <button
                    key={opt.key}
                    onClick={() => setPendingSort(opt.key)}
                    className="px-4 py-2 rounded-full text-sm font-medium"
                    style={{
                      backgroundColor: isActive
                        ? "rgb(184, 212, 230)"
                        : "#F3F4F6",
                      color: "#374151",
                      border: "1px solid #E5E7EB",
                      cursor: "pointer",
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </Box>
          </Box>

          {/* Status Section */}
          <Box className="mb-6">
            <Text className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
              {t("exams.filter.statusHeader")}
            </Text>
            <Box className="flex flex-wrap gap-2">
              {statusOptions.map((opt) => {
                const isActive = pendingStatus === opt.key;
                return (
                  <button
                    key={opt.key}
                    onClick={() => setPendingStatus(opt.key)}
                    className="px-4 py-2 rounded-full text-sm font-medium"
                    style={{
                      backgroundColor: isActive
                        ? "rgb(184, 212, 230)"
                        : "#F3F4F6",
                      color: "#374151",
                      border: "1px solid #E5E7EB",
                      cursor: "pointer",
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </Box>
          </Box>

          {/* Apply Button */}
          <CustomButton label={t("exams.filter.apply")} onClick={handleApply} />
        </Box>
      </Sheet>
    </>
  );
};
