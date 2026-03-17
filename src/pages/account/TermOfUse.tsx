import { Page, Box, Text, useNavigate } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { useScrollToTop } from "@/hooks/useScrollToTop";

import { t } from "@/i18n";
import { PageHeader } from "@/components/common";

const TermOfUse = () => {
  const navigate = useNavigate();
  const { scrollContainerRef, handleScroll } = useScrollToTop(300);

  const sections = Array.from({ length: 11 }, (_, i) => i + 1);

  return (
    <Page className="bg-transparent relative flex flex-col h-screen overflow-hidden">
      <PageHeader
        title={t("term_of_use.title")}
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box
        ref={scrollContainerRef as any}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 pb-24 no-scrollbar"
        style={{
          paddingTop: "16px",
          backgroundColor: designSystem.colors.brand.background,
        }}
      >
        <Box className="bg-white rounded-2xl p-6 shadow-sm">
          <Box className="mb-8">
            {/* Last Updated */}
            <Text
              size="small"
              className="mb-2 font-medium font-secondary"
              style={{ color: designSystem.colors.brand.secondary }}
            >
              {t("term_of_use.last_updated")} 11/03/2026
            </Text>

            {/* Main Title */}
            <Text.Title
              size="xLarge"
              className="font-bold mb-2 font-secondary"
              style={{ color: designSystem.colors.brand.primary }}
            >
              {t("term_of_use.main_title")}
            </Text.Title>
            <Box
              className="w-[48px] h-[4px] rounded-full"
              style={{ backgroundColor: designSystem.colors.brand.accent }}
            ></Box>
          </Box>

          <Box className="mb-8">
            <Text
              className="font-secondary leading-relaxed whitespace-pre-wrap"
              style={{
                fontSize: designSystem.typography.bodySm.fontSize,
                color: designSystem.colors.gray[700],
              }}
            >
              {t("term_of_use.intro")}
            </Text>
          </Box>

          <Box className="space-y-8">
            {sections.map((num) => (
              <Box key={num}>
                <Box className="flex items-center mb-3">
                  <Box
                    className="w-7 h-7 rounded-full flex items-center justify-center mr-3 font-bold text-sm shrink-0"
                    style={{
                      backgroundColor: designSystem.colors.brand.accent,
                      color: designSystem.colors.brand.primary,
                    }}
                  >
                    {num}
                  </Box>
                  <Text.Title
                    size="large"
                    className="font-secondary font-bold text-base leading-tight"
                    style={{ color: designSystem.colors.brand.primary }}
                  >
                    {t(`term_of_use.section_${num}_title`).replace(
                      /^\d+\.\s*/,
                      "",
                    )}
                  </Text.Title>
                </Box>
                <Text
                  className="font-secondary text-left whitespace-pre-wrap leading-relaxed"
                  style={{
                    fontSize: designSystem.typography.bodySm.fontSize,
                    color: designSystem.colors.text.secondary,
                  }}
                >
                  {t(`term_of_use.section_${num}_content`)}
                </Text>
              </Box>
            ))}
          </Box>

          <Box
            className="mt-12 pt-8 border-t text-center"
            style={{ borderColor: designSystem.colors.gray[50] }}
          >
            <Text
              className="font-secondary font-medium tracking-widest leading-loose"
              style={{
                fontSize: designSystem.typography.bottomNavLabel.fontSize,
                color: designSystem.colors.gray[400],
              }}
            >
              {t("term_of_use.footer")}
            </Text>
          </Box>
        </Box>
      </Box>
    </Page>
  );
};

export default TermOfUse;
