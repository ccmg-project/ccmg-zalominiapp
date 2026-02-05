import React, { useState } from "react";
import { Sheet, Box, Text, Radio, Checkbox } from "zmp-ui";
import { IoCloseOutline } from "react-icons/io5";
import { CustomButton } from "@/components/drawer";

export interface FilterState {
  source: string;
  price: string[];
  level: string[];
  mode: string[];
  language: string[];
}

interface CourseFilterProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: FilterState) => void;
  onReset?: () => void;
  initialFilters?: FilterState;
}

const CourseFilter: React.FC<CourseFilterProps> = ({
  visible,
  onClose,
  onApply,
  onReset,
  initialFilters,
}) => {
  const [filters, setFilters] = useState<FilterState>(
    initialFilters || {
      source: "All",
      price: [],
      level: [],
      mode: [],
      language: [],
    },
  );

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

  const handleSourceChange = (value: string) => {
    setFilters((prev) => ({ ...prev, source: value }));
  };

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  const handleReset = () => {
    const defaultFilters = {
      source: "All",
      price: [],
      level: [],
      mode: [],
      language: [],
    };
    setFilters(defaultFilters);
    if (onReset) onReset();
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      mask
      handler
      swipeToClose
      height="80%"
    >
      <Box className="flex flex-col h-full bg-white relative">
        <Box className="px-4 py-3 border-b flex justify-between items-center">
          <Box className="flex items-center gap-3">
            <Box onClick={onClose} className="cursor-pointer">
              <IoCloseOutline size={24} className="text-gray-500" />
            </Box>
            <Text.Title size="large">Bộ Lọc</Text.Title>
          </Box>
          <Text className="text-[#4A708B] font-medium" onClick={handleReset}>
            Thiết lập lại
          </Text>
        </Box>

        <Box className="flex-1 overflow-y-auto p-4 pb-24">
          {/* Provider Section */}
          <Box className="mb-6">
            <Text.Title size="small" className="mb-3 font-bold">
              Nhà cung cấp
            </Text.Title>
            <Box className="flex flex-col gap-2">
              <Radio
                label="Tất cả"
                value="All"
                checked={filters.source === "All"}
                onChange={() => handleSourceChange("All")}
              />
              <Radio
                label="GRESA"
                value="GRESA"
                checked={filters.source === "GRESA"}
                onChange={() => handleSourceChange("GRESA")}
              />
              <Radio
                label="TREBS"
                value="TREBS"
                checked={filters.source === "TREBS"}
                onChange={() => handleSourceChange("TREBS")}
              />
            </Box>
          </Box>

          {/* Price Section */}
          <Box className="mb-6">
            <Text.Title size="small" className="mb-3 font-bold">
              Học phí
            </Text.Title>
            <Box className="flex flex-col gap-2">
              <Checkbox
                label="Miễn phí"
                value="Free"
                checked={filters.price.includes("Free")}
                onChange={(e: any) =>
                  handleCheckboxChange("price", "Free", e.target.checked)
                }
              />
              <Checkbox
                label="Trả phí"
                value="Paid"
                checked={filters.price.includes("Paid")}
                onChange={(e: any) =>
                  handleCheckboxChange("price", "Paid", e.target.checked)
                }
              />
            </Box>
          </Box>

          {/* Level Section */}
          <Box className="mb-6">
            <Text.Title size="small" className="mb-3 font-bold">
              Cấp độ
            </Text.Title>
            <Box className="grid grid-cols-2 gap-2">
              {[
                "Cơ bản",
                "Trung cấp",
                "Nâng cao",
                "Professional",
                "Seminar",
              ].map((level) => (
                <Checkbox
                  key={level}
                  label={level}
                  value={level}
                  checked={filters.level.includes(level)}
                  onChange={(e: any) =>
                    handleCheckboxChange("level", level, e.target.checked)
                  }
                />
              ))}
            </Box>
          </Box>

          {/* Learning Mode Section */}
          <Box className="mb-6">
            <Text.Title size="small" className="mb-3 font-bold">
              Hình thức học
            </Text.Title>
            <Box className="flex flex-col gap-2">
              {["Online", "Offline", "Hybrid"].map((mode) => (
                <Checkbox
                  key={mode}
                  label={mode}
                  value={mode}
                  checked={filters.mode.includes(mode)}
                  onChange={(e: any) =>
                    handleCheckboxChange("mode", mode, e.target.checked)
                  }
                />
              ))}
            </Box>
          </Box>

          {/* Language Section */}
          <Box className="mb-6">
            <Text.Title size="small" className="mb-3 font-bold">
              Ngôn ngữ
            </Text.Title>
            <Box className="flex flex-col gap-2">
              {["Vietnamese", "English", "ThaiLand"].map((lang) => (
                <Checkbox
                  key={lang}
                  label={lang}
                  value={lang}
                  checked={filters.language.includes(lang)}
                  onChange={(e: any) =>
                    handleCheckboxChange("language", lang, e.target.checked)
                  }
                />
              ))}
            </Box>
          </Box>
        </Box>

        {/* Footer Actions */}
        <Box className="absolute bottom-0 left-0 right-0 px-4 pb-8 pt-4 bg-white border-t border-gray-100 shadow-lg">
          <CustomButton
            label="Áp dụng bộ lọc"
            onClick={handleApply}
            className="bg-[#C8D9E6] text-[#202244]"
          />
        </Box>
      </Box>
    </Sheet>
  );
};

export default CourseFilter;
