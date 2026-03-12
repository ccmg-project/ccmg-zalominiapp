import React, { useState } from "react";
import { Sheet, Box, Text, Radio, Checkbox } from "zmp-ui";
import { IoCloseOutline } from "react-icons/io5";
import { CustomButton } from "@/components/drawer";
import { FilterSection } from "@/components/common";
import { t } from "@/i18n";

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
            <Text.Title size="large">{t("courses.filter.title")}</Text.Title>
          </Box>
          <Text className="text-[#4A708B] font-medium" onClick={handleReset}>
            {t("courses.filter.reset")}
          </Text>
        </Box>

        <Box className="flex-1 overflow-y-auto p-4 pb-24 no-scrollbar">
          {/* Provider Section */}
          <FilterSection title={t("courses.filter.provider")}>
            <Radio
              label={t("courses.filter.all")}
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
            <Radio
              label="AutomationLand"
              value="AutomationLand"
              checked={filters.source === "AutomationLand"}
              onChange={() => handleSourceChange("AutomationLand")}
            />
          </FilterSection>

          {/* Price Section */}
          <FilterSection title={t("courses.filter.price")}>
            <Checkbox
              label={t("courses.filter.free")}
              value="Free"
              checked={filters.price.includes("Free")}
              onChange={(e: any) =>
                handleCheckboxChange("price", "Free", e.target.checked)
              }
            />
            <Checkbox
              label={t("courses.filter.paid")}
              value="Paid"
              checked={filters.price.includes("Paid")}
              onChange={(e: any) =>
                handleCheckboxChange("price", "Paid", e.target.checked)
              }
            />
          </FilterSection>

          {/* Level Section */}
          <FilterSection
            title={t("courses.filter.level")}
            contentClassName="grid grid-cols-2 gap-2"
          >
            {["Cơ bản", "Trung cấp", "Nâng cao", "Professional", "Seminar"].map(
              (level) => (
                <Checkbox
                  key={level}
                  label={t(`courses.filter.levels.${level}`)}
                  value={level}
                  checked={filters.level.includes(level)}
                  onChange={(e: any) =>
                    handleCheckboxChange("level", level, e.target.checked)
                  }
                />
              ),
            )}
          </FilterSection>

          {/* Learning Mode Section */}
          <FilterSection title={t("courses.filter.mode")}>
            {["Online", "Offline", "Hybrid"].map((mode) => (
              <Checkbox
                key={mode}
                label={t(`courses.filter.modes.${mode}`)}
                value={mode}
                checked={filters.mode.includes(mode)}
                onChange={(e: any) =>
                  handleCheckboxChange("mode", mode, e.target.checked)
                }
              />
            ))}
          </FilterSection>

          {/* Language Section */}
          <FilterSection title={t("courses.filter.language")}>
            {["Vietnamese", "English", "Thai"].map((lang) => (
              <Checkbox
                key={lang}
                label={t(`courses.filter.languages.${lang}`)}
                value={lang}
                checked={filters.language.includes(lang)}
                onChange={(e: any) =>
                  handleCheckboxChange("language", lang, e.target.checked)
                }
              />
            ))}
          </FilterSection>
        </Box>

        {/* Footer Actions */}
        <Box className="absolute bottom-0 left-0 right-0 px-4 pb-8 pt-4 bg-white border-t border-gray-100 shadow-lg">
          <CustomButton
            label={t("courses.filter.apply")}
            onClick={handleApply}
            className="bg-[#C8D9E6] text-[#202244]"
          />
        </Box>
      </Box>
    </Sheet>
  );
};

export default CourseFilter;
