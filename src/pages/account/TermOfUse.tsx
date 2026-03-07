import { Page, Box, Text, useNavigate } from "zmp-ui";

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
        className="bg-[#EEF5FA] flex-1 overflow-y-auto px-4 pb-24 no-scrollbar"
        style={{ paddingTop: headerHeight }}
      >
        <Box className="bg-white rounded-2xl p-6 shadow-sm">
          <Box className="mb-8">
            {/* Last Updated */}
            <Text size="small" className="text-[#4A708B] mb-2 font-medium">
              {t("term_of_use.last_updated")} 24/05/2024
            </Text>

            {/* Main Title */}
            <Text.Title size="xLarge" className="font-bold text-[#202244] mb-2">
              {t("term_of_use.main_title")}
            </Text.Title>
            <Box className="w-[48px] h-[4px] bg-[#C8D9E5] rounded-full"></Box>
          </Box>

          <Box className="space-y-5">
            {/* Section 1 */}
            <Box>
              <Box className="flex items-center mb-3">
                <Box className="w-6 h-6 rounded-full bg-[#C8D9E6] flex items-center justify-center mr-3 text-[#202244] font-bold text-xs">
                  1
                </Box>
                <Text.Title
                  size="large"
                  className="font-secondary font-bold text-base text-[#202244]"
                >
                  {t("term_of_use.section_1_title")}
                </Text.Title>
              </Box>
              <Text className="text-[#545454] font-secondary text-sm text-left">
                {t("term_of_use.section_1_content")}
              </Text>
            </Box>

            {/* Section 2 */}
            <Box>
              <Box className="flex items-center mb-3">
                <Box className="w-6 h-6 rounded-full bg-[#C8D9E6] flex items-center justify-center mr-3 text-[#202244] font-bold text-xs">
                  2
                </Box>
                <Text.Title
                  size="large"
                  className="font-secondary font-bold text-base text-[#202244]"
                >
                  {t("term_of_use.section_2_title")}
                </Text.Title>
              </Box>
              <Text className="text-[#545454] font-secondary text-sm text-left">
                {t("term_of_use.section_2_content_1")}
              </Text>
              <Box className="h-4" /> {/* Spacing */}
              <Text className="text-[#545454] font-secondary text-sm text-left">
                {t("term_of_use.section_2_content_2")}
              </Text>
            </Box>

            {/* Section 3 */}
            <Box>
              <Box className="flex items-center mb-3">
                <Box className="w-6 h-6 rounded-full bg-[#C8D9E6] flex items-center justify-center mr-3 text-[#202244] font-bold text-xs">
                  3
                </Box>
                <Text.Title
                  size="large"
                  className="font-secondary font-bold text-base text-[#202244]"
                >
                  {t("term_of_use.section_3_title")}
                </Text.Title>
              </Box>
              <Text className="text-[#545454] font-secondary text-sm text-left">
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
