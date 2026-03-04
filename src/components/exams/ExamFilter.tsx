import React, { useState } from "react";
import { Box, Sheet, Text } from "zmp-ui";
import { SlidersHorizontal } from "lucide-react";
import CustomButton from "@/components/drawer/CustomButton";

export type SortFilter = "default" | "latest" | "oldest";
export type StatusFilter = "all" | "completed" | "not_started";

interface ExamFilterProps {
  sortBy: SortFilter;
  onSortChange: (sort: SortFilter) => void;
  statusFilter: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
}

const SORT_OPTIONS: { key: SortFilter; label: string }[] = [
  { key: "default", label: "Mặc định" },
  { key: "latest", label: "Mới nhất" },
  { key: "oldest", label: "Cũ nhất" },
];

const STATUS_OPTIONS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "not_started", label: "Chưa làm" },
  { key: "completed", label: "Đã làm" },
];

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

  return (
    <>
      {/* Trigger Row */}
      <Box className="flex justify-between items-center mb-3">
        <Box className="text-sm font-semibold text-gray-900">
          Tất cả đề kiểm tra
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
          <SlidersHorizontal size={13} />
          Bộ lọc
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
      >
        <Box className="px-4 pt-2 pb-8">
          {/* Sheet Header */}
          <Box className="flex justify-between items-center py-3 mb-2 border-b border-gray-100">
            <Text className="font-bold text-base">Bộ lọc</Text>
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
              Đặt lại
            </button>
          </Box>

          {/* Sort Section */}
          <Box className="mb-5">
            <Text className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
              Sắp xếp
            </Text>
            <Box className="flex flex-wrap gap-2">
              {SORT_OPTIONS.map((opt) => {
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
              Trạng thái
            </Text>
            <Box className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((opt) => {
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
          <CustomButton label="Áp dụng" onClick={handleApply} />
        </Box>
      </Sheet>
    </>
  );
};
