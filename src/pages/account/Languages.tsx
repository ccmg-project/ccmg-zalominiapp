import { useState } from "react";
import { Page, Box, useNavigate } from "zmp-ui";
import { PageHeader } from "@/components/common";
import { designSystem } from "@/constants/designSystem";

import { t, setLanguage, getCurrentLanguage } from "@/i18n";
import { LanguageItem } from "@/components/account";
import VietnamFlag from "@/assets/images/vietnam-flag.jpg";
import USAFlag from "@/assets/images/usa-flag.jpg";

const Languages = () => {
  const navigate = useNavigate();
  const [selectedLang, setSelectedLang] = useState(getCurrentLanguage());

  const handleChangeLanguage = (lang: "vi" | "en") => {
    setLanguage(lang);
    setSelectedLang(lang);

    setTimeout(() => {
      navigate(-1);
    }, 200);
  };

  const languages = [
    { code: "vi", name: t("languages.vi"), flag: VietnamFlag },
    { code: "en", name: t("languages.en"), flag: USAFlag },
  ] as const;

  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <PageHeader
        title={t("languages.title")}
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box
        className="flex-1 overflow-y-auto pt-4 px-4 pb-4 no-scrollbar"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <Box className="bg-white rounded-2xl overflow-hidden shadow-sm">
          {languages.map((lang) => (
            <LanguageItem
              key={lang.code}
              flag={lang.flag}
              name={lang.name}
              isSelected={selectedLang === lang.code}
              onClick={() => handleChangeLanguage(lang.code)}
            />
          ))}
        </Box>
      </Box>
    </Page>
  );
};

export default Languages;
