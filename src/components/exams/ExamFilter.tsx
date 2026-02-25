import React, { useState } from "react";
import { Box, Sheet, Text, Checkbox } from "zmp-ui";
import { ListFilter, X } from "lucide-react";
import CustomButton from "@/components/drawer/CustomButton";
import { FilterSection } from "@/components/common";

interface ExamFilterProps {
  sortBy: "all" | "latest";
  onSortChange: (sort: "all" | "latest") => void;
  onFilterChange?: (filters: any) => void;
}

interface FilterState {
  category: string[];
  status: string[];
  duration: string[];
}

export const ExamFilter: React.FC<ExamFilterProps> = ({
  sortBy,
  onSortChange,
  onFilterChange,
}) => {
  const [sheetVisible, setSheetVisible] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    category: [],
    status: [],
    duration: [],
  });

  const handleCheckboxChange = (
    field: keyof FilterState,
    value: string,
    checked: boolean,
  ) => {
    setFilters((prev) => {
      const currentList = prev[field] as string[];
      if (checked) {
        return { ...prev, [field]: [...currentList, value] };
      } else {
        return {
          ...prev,
          [field]: currentList.filter((item) => item !== value),
        };
      }
    });
  };

  const handleReset = () => {
    setFilters({
      category: [],
      status: [],
      duration: [],
    });
  };

  const handleApply = () => {
    if (onFilterChange) {
      onFilterChange(filters);
    }
    setSheetVisible(false);
  };

  return (
    <>
      <Box className="flex justify-between items-center mb-3">
        <Box className="flex items-center gap-2">
          <Box className="text-sm font-semibold text-gray-900">
            Tất cả đề kiểm tra
          </Box>
          {/* Filter Trigger */}
          <div
            onClick={() => setSheetVisible(true)}
            className="p-1.5 rounded-full bg-gray-100 text-gray-600 active:bg-gray-200 cursor-pointer"
          >
            <ListFilter size={16} />
          </div>
        </Box>

        <Box className="flex gap-2">
          <button
            onClick={() => onSortChange("all")}
            className="text-xs px-2 py-1"
            style={{
              color: sortBy === "all" ? "#007AFF" : "#8E8E93",
              fontWeight: sortBy === "all" ? 600 : 400,
            }}
          >
            Tất cả
          </button>

          <Box style={{ color: "#8E8E93" }}>•</Box>

          <button
            onClick={() => onSortChange("latest")}
            className="text-xs px-2 py-1"
            style={{
              color: sortBy === "latest" ? "#007AFF" : "#8E8E93",
              fontWeight: sortBy === "latest" ? 600 : 400,
            }}
          >
            Mới nhất
          </button>
        </Box>
      </Box>

      {/* Filter Sheet */}
      <Sheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
        mask
        handler
        swipeToClose
        height="75%"
        className="custom-filter-sheet"
      >
        <Box className="flex flex-col h-full bg-white relative">
          {/* Header */}
          <Box className="px-4 py-3 border-b flex justify-between items-center">
            <Box className="flex items-center gap-3">
              <Box
                onClick={() => setSheetVisible(false)}
                className="cursor-pointer"
              >
                <X size={24} className="text-gray-500" />
              </Box>
              <Text.Title size="large">Bộ Lọc</Text.Title>
            </Box>
            <Text className="text-[#1E40AF] font-medium" onClick={handleReset}>
              Thiết lập lại
            </Text>
          </Box>

          {/* Content */}
          <Box className="flex-1 overflow-y-auto p-4 pb-24 no-scrollbar">
            {/* Category Section */}
            <FilterSection title="Lĩnh vực">
              {[
                { label: "Kiến thức cơ sở", value: "CO_SO" },
                { label: "Kiến thức chuyên môn", value: "CHUYEN_MON" },
              ].map((item) => (
                <Checkbox
                  key={item.value}
                  label={item.label}
                  value={item.value}
                  checked={filters.category.includes(item.value)}
                  onChange={(e: any) =>
                    handleCheckboxChange(
                      "category",
                      item.value,
                      e.target.checked,
                    )
                  }
                />
              ))}
            </FilterSection>

            {/* Status Section */}
            <FilterSection title="Trạng thái">
              {[
                { label: "Chưa làm", value: "not_started" },
                { label: "Đã làm", value: "completed" },
              ].map((item) => (
                <Checkbox
                  key={item.value}
                  label={item.label}
                  value={item.value}
                  checked={filters.status.includes(item.value)}
                  onChange={(e: any) =>
                    handleCheckboxChange("status", item.value, e.target.checked)
                  }
                />
              ))}
            </FilterSection>

            {/* Duration Section (Mock) */}
            <FilterSection
              title="Thời gian làm bài"
              contentClassName="grid grid-cols-2 gap-2"
            >
              {[
                { label: "< 30 phút", value: "under_30" },
                { label: "30 - 60 phút", value: "30_60" },
                { label: "> 60 phút", value: "over_60" },
              ].map((item) => (
                <Checkbox
                  key={item.value}
                  label={item.label}
                  value={item.value}
                  checked={filters.duration.includes(item.value)}
                  onChange={(e: any) =>
                    handleCheckboxChange(
                      "duration",
                      item.value,
                      e.target.checked,
                    )
                  }
                />
              ))}
            </FilterSection>
          </Box>

          {/* Footer Actions */}
          <Box className="absolute bottom-0 left-0 right-0 px-4 pb-8 pt-4 bg-white border-t border-gray-100 shadow-lg">
            <CustomButton
              label="Áp dụng bộ lọc"
              onClick={handleApply}
            //   className="bg-[#1E40AF] text-white"
            />
          </Box>
        </Box>
      </Sheet>
    </>
  );
};
