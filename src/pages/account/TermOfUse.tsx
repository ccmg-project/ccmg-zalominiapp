import { Page, Box, Text, useNavigate } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";

import { t } from "@/i18n";
import { PageHeader } from "@/components/common";
import useElementHeight from "@/hooks/useElementHeight";

const TermOfUse = () => {
  const navigate = useNavigate();
  const [headerRef, headerHeight] = useElementHeight();
  console.log(headerHeight);

  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <div ref={headerRef}>
        <PageHeader
          title={t("term_of_use.title")}
          showBackIcon
          onBackClick={() => navigate(-1)}
        />
      </div>

      <Box
        className="flex-1 overflow-y-auto px-4 pb-24 no-scrollbar"
        style={{
          paddingTop: headerHeight,
          backgroundColor: designSystem.colors.brand.background,
        }}
      >
        <Box className="bg-white rounded-2xl p-6 shadow-sm">
          <Box className="mb-8">
            {/* Last Updated */}
            <Text
              size="small"
              className="mb-2 font-medium"
              style={{ color: designSystem.colors.brand.secondary }}
            >
              {t("term_of_use.last_updated")} 24/05/2024
            </Text>

            {/* Main Title */}
            <Text.Title
              size="xLarge"
              className="font-bold mb-2"
              style={{ color: designSystem.colors.brand.primary }}
            >
              {t("term_of_use.main_title")}
            </Text.Title>
            <Box
              className="w-[48px] h-[4px] rounded-full"
              style={{ backgroundColor: designSystem.colors.brand.accent }}
            ></Box>
          </Box>

          <Box className="space-y-5">
            {/* Section 1 */}
            <Box>
              <Box className="flex items-center mb-3">
                <Box
                  className="w-6 h-6 rounded-full flex items-center justify-center mr-3 font-bold text-xs"
                  style={{
                    backgroundColor: designSystem.colors.brand.accent,
                    color: designSystem.colors.brand.primary,
                  }}
                >
                  1
                </Box>
                <Text.Title
                  size="large"
                  className="font-secondary font-bold text-base"
                  style={{ color: designSystem.colors.brand.primary }}
                >
                  {t("term_of_use.section_1_title")}
                </Text.Title>
              </Box>
              <Text
                className="font-secondary text-sm text-left"
                style={{ color: designSystem.colors.text.secondary }}
              >
                {t("term_of_use.section_1_content")}
              </Text>
            </Box>

            {/* Section 2 */}
            <Box>
              <Box className="flex items-center mb-3">
                <Box
                  className="w-6 h-6 rounded-full flex items-center justify-center mr-3 font-bold text-xs"
                  style={{
                    backgroundColor: designSystem.colors.brand.accent,
                    color: designSystem.colors.brand.primary,
                  }}
                >
                  2
                </Box>
                <Text.Title
                  size="large"
                  className="font-secondary font-bold text-base"
                  style={{ color: designSystem.colors.brand.primary }}
                >
                  {t("term_of_use.section_2_title")}
                </Text.Title>
              </Box>
              <Text
                className="font-secondary text-sm text-left"
                style={{ color: designSystem.colors.text.secondary }}
              >
                {t("term_of_use.section_2_content_1")}
              </Text>
              <Box className="h-4" /> {/* Spacing */}
              <Text
                className="font-secondary text-sm text-left"
                style={{ color: designSystem.colors.text.secondary }}
              >
                {t("term_of_use.section_2_content_2")}
              </Text>
            </Box>

            {/* Section 3 */}
            <Box>
              <Box className="flex items-center mb-3">
                <Box
                  className="w-6 h-6 rounded-full flex items-center justify-center mr-3 font-bold text-xs"
                  style={{
                    backgroundColor: designSystem.colors.brand.accent,
                    color: designSystem.colors.brand.primary,
                  }}
                >
                  3
                </Box>
                <Text.Title
                  size="large"
                  className="font-secondary font-bold text-base"
                  style={{ color: designSystem.colors.brand.primary }}
                >
                  {t("term_of_use.section_3_title")}
                </Text.Title>
              </Box>
              <Text
                className="font-secondary text-sm text-left"
                style={{ color: designSystem.colors.text.secondary }}
              >
                {t("term_of_use.section_3_content")}
              </Text>
            </Box>
          </Box>
        </Box>
      </Box>
    </Page>
  );
};

export default TermOfUse;
