import { useState } from "react";
import { Page, Box, useNavigate } from "zmp-ui";
import { PageHeader } from "@/components/common";

import { t, setLanguage, getCurrentLanguage } from "@/i18n";
import { LanguageItem } from "@/components/account";
import VietnamFlag from "@/assets/images/vietnam-flag.jpg";
import USAFlag from "@/assets/images/usa-flag.jpg";
import useElementHeight from "@/hooks/useElementHeight";

const Languages = () => {
  const navigate = useNavigate();
  const [selectedLang, setSelectedLang] = useState(getCurrentLanguage());
  const [headerRef, headerHeight] = useElementHeight();
  console.log(headerHeight);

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
      <div ref={headerRef}>
        <PageHeader
          title={t("languages.title")}
          showBackIcon
          onBackClick={() => navigate(-1)}
        />
      </div>

      <Box
        className="bg-[#EEF5FA] flex-1 overflow-y-auto px-4 pb-4 no-scrollbar"
        style={{ paddingTop: headerHeight }}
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
