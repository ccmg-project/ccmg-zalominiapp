import React, { useState } from "react";
import { Page, Box, Text, useNavigate, Avatar } from "zmp-ui";
import { PageHeader } from "@/components/common";
import { FaCheck } from "react-icons/fa6";

import VietnamFlag from "@/assets/images/vietnam-flag.jpg";
import USAFlag from "@/assets/images/usa-flag.jpg";

interface LanguageItemProps {
  flag: string;
  name: string;
  isSelected?: boolean;
  onClick?: () => void;
}

const LanguageItem: React.FC<LanguageItemProps> = ({
  flag,
  name,
  isSelected,
  onClick,
}) => (
  <Box
    className="flex items-center justify-between p-4 bg-white active:bg-gray-50 transition-colors cursor-pointer border-b border-gray last:border-0"
    onClick={onClick}
  >
    <Box className="flex items-center">
      <Avatar className="mr-4" src={flag} />
      <Text.Title
        size="small"
        className="text-base font-semibold text-[#202244]"
      >
        {name}
      </Text.Title>
    </Box>
    {isSelected && <FaCheck size={24} color="#4A708B" />}
  </Box>
);

const Languages = () => {
  const navigate = useNavigate();
  const [selectedLang, setSelectedLang] = useState("vi");

  const languages = [
    { code: "vi", name: "Tiếng Việt", flag: VietnamFlag },
    { code: "en", name: "English (US)", flag: USAFlag },
  ];

  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <PageHeader
        title="Ngôn ngữ"
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box className="bg-[#EEF5FA] flex-1 overflow-y-auto pt-16 px-4 pb-4">
        <Box className="bg-white rounded-2xl overflow-hidden shadow-sm mt-4">
          {languages.map((lang) => (
            <LanguageItem
              key={lang.code}
              flag={lang.flag}
              name={lang.name}
              isSelected={selectedLang === lang.code}
              onClick={() => setSelectedLang(lang.code)}
            />
          ))}
        </Box>
      </Box>
    </Page>
  );
};

export default Languages;
