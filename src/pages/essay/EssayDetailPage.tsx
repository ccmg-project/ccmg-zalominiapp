import { useState, useEffect } from "react";
import { Page, Box, Button } from "zmp-ui";
import { useNavigate, useParams } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { serviceContainer } from "@/services/ServiceContainer";
import { Essay } from "@/types/Essay";
import { Loading } from "@/components/common";
import PageHeader from "@/components/common/PageHeader";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";
import { TourService } from "@/services/TourService";

const EssayDetailPage = () => {
  const { id: initialId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [essay, setEssay] = useState<Essay | null>(null);
  const [loading, setLoading] = useState(true);
  const [allEssays, setAllEssays] = useState<Essay[]>([]);
  const [swiper, setSwiper] = useState<SwiperType | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeId, setActiveId] = useState(initialId);

  useEffect(() => {
    const fetchEssay = async () => {
      if (!initialId) return;

      // If we already have essays in memory, we don't want to re-fetch and cause flicker
      if (allEssays.length > 0) return;

      try {
        setLoading(true);
        const essayData =
          await serviceContainer.essayService.getById(initialId);

        if (essayData) {
          setEssay(essayData);
          // Fetch based on category instead of group for better compatibility with MongoDB structure
          const groupEssays = await serviceContainer.essayService.getByCategory(
            essayData.category,
          );
          setAllEssays(groupEssays);

          const index = groupEssays.findIndex((e) => e.id === initialId);
          if (index !== -1) {
            setCurrentIndex(index);
          }
        }
      } catch (error) {
        console.error("Error fetching essay:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEssay();
  }, [initialId, allEssays.length]);

  // Start Tour after loading
  useEffect(() => {
    if (!loading && essay) {
      TourService.start("essay-detail");
    }
  }, [loading, !!essay]);

  const handleSlideChange = (s: SwiperType) => {
    const newIndex = s.activeIndex;
    setCurrentIndex(newIndex);
    const currentEssay = allEssays[newIndex];
    if (currentEssay && currentEssay.id !== activeId) {
      setActiveId(currentEssay.id);
      setEssay(currentEssay);
      // Sync URL without triggering AnimationRoutes re-mount/animation
      window.history.replaceState(null, "", `/essay/${currentEssay.id}`);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < allEssays.length - 1) {
      swiper?.slideNext();
    } else {
      navigate("/essay");
    }
  };

  return (
    <Page
      className="flex flex-col h-screen !overflow-hidden"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      {/* Fixed Header Container */}
      <Box
        id="tour-essay-detail-header"
        className="flex-none z-[1000] relative bg-white pt-6"
      >
        <PageHeader
          title={
            <Box>
              <Box className="font-bold text-base leading-tight">
                {t("essay.detailTitle")}
              </Box>
              {allEssays.length > 0 && (
                <Box className="text-[10px] text-gray-400 font-normal uppercase tracking-wider mt-0.5">
                  {t("essay.questionIndex", {
                    current: currentIndex + 1,
                    total: allEssays.length,
                  })}
                </Box>
              )}
            </Box>
          }
          showBackIcon={true}
          onBackClick={() => navigate("/essay")}
          backgroundColor={designSystem.colors.background.primary}
          className="essay-detail-header"
          style={{ borderBottom: "none" }}
        />

        {/* Option 1: Slim Progress Bar */}
        {allEssays.length > 0 && (
          <Box
            className="h-[3px] w-full overflow-hidden"
            style={{ backgroundColor: designSystem.colors.gray[50] }}
          >
            <Box
              className="h-full transition-all duration-300 ease-out"
              style={{
                backgroundColor: designSystem.colors.brand.interactive,
                width: `${((currentIndex + 1) / allEssays.length) * 100}%`,
              }}
            />
          </Box>
        )}
      </Box>

      {/* Main Content Area */}
      <Box className="flex-1 overflow-hidden relative">
        {loading && allEssays.length === 0 ? (
          <Box
            className="absolute inset-0 z-50 flex justify-center items-center"
            style={{ backgroundColor: designSystem.colors.brand.background }}
          >
            <Loading />
          </Box>
        ) : !essay && allEssays.length === 0 ? (
          <Box className="flex-1 flex justify-center items-center">
            <p style={{ color: designSystem.colors.text.error }}>
              {t("essay.notFound")}
            </p>
          </Box>
        ) : (
          <>
            <Swiper
              key="essay-swiper-stable"
              className="h-full"
              onSwiper={setSwiper}
              initialSlide={currentIndex}
              onSlideChange={handleSlideChange}
              spaceBetween={16}
              slidesPerView={1.05}
              centeredSlides={true}
              observer={true}
              observeParents={true}
            >
              {allEssays.map((item) => (
                <SwiperSlide
                  key={item.id}
                  className="h-full"
                  style={{
                    paddingTop: " 16px",
                  }}
                >
                  <Box
                    id="tour-essay-detail-content"
                    className="h-full overflow-y-auto pb-24 px-4 no-scrollbar"
                  >
                    {/* Category Header */}
                    <Box className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
                      <Box className="flex items-center gap-2 mb-3">
                        <span
                          className="text-[10px] font-bold px-3 py-1 rounded-lg uppercase tracking-wider border"
                          style={{
                            backgroundColor:
                              item.category === "CO_SO"
                                ? designSystem.colors.brand.categories.co_so.bg
                                : designSystem.colors.brand.categories
                                    .professional.bg,
                            color:
                              item.category === "CO_SO"
                                ? designSystem.colors.brand.categories.co_so
                                    .text
                                : designSystem.colors.brand.categories
                                    .professional.text,
                            borderColor:
                              item.category === "CO_SO"
                                ? designSystem.colors.brand.categories.co_so
                                    .border
                                : designSystem.colors.brand.categories
                                    .professional.border,
                          }}
                        >
                          {t(`exams.tabs.${item.category}`)}
                        </span>
                      </Box>
                      <p
                        className="text-base font-medium leading-relaxed"
                        style={{ color: designSystem.colors.gray[900] }}
                      >
                        {item.content.replace(/^[-\s•]+/, "").trim()}
                      </p>
                    </Box>

                    {/* Key Points Section */}
                    {item.keywords && item.keywords.length > 0 && (
                      <Box className="bg-white rounded-2xl p-3 mb-4 shadow-sm">
                        <h3
                          className="font-bold mb-4 flex items-center gap-2"
                          style={{ color: designSystem.colors.gray[800] }}
                        >
                          <span className="text-xl">💡</span>{" "}
                          {t("essay.suggestions")}
                        </h3>
                        <ul className="">
                          {item.keywords.map((keyword, index) => {
                            const cleanedKeyword = keyword
                              .replace(/^[-\s•]+/, "")
                              .trim();
                            const isHeader = cleanedKeyword.endsWith(":");

                            return (
                              <li
                                key={index}
                                className={`flex items-start gap-3 p-3 rounded-xl transition-colors ${
                                  isHeader ? "mt-2 first:mt-0" : ""
                                }`}
                                style={
                                  !isHeader
                                    ? {
                                        backgroundColor: "transparent",
                                      }
                                    : undefined
                                }
                                onMouseEnter={(e) => {
                                  if (!isHeader)
                                    e.currentTarget.style.backgroundColor =
                                      designSystem.colors.gray[50];
                                }}
                                onMouseLeave={(e) => {
                                  if (!isHeader)
                                    e.currentTarget.style.backgroundColor =
                                      "transparent";
                                }}
                              >
                                {!isHeader && (
                                  <span
                                    className="flex-shrink-0 w-2 h-2 rounded-full mt-2"
                                    style={{
                                      backgroundColor:
                                        designSystem.colors.brand.interactive,
                                    }}
                                  />
                                )}
                                <span
                                  className="leading-relaxed"
                                  style={{
                                    color: designSystem.colors.gray[700],
                                  }}
                                >
                                  {cleanedKeyword}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </Box>
                    )}
                  </Box>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* Fixed Next Button */}
            {allEssays.length > 0 && (
              <Box
                id="tour-essay-detail-next"
                className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t z-50"
                style={{
                  height: "min-content",
                  borderColor: designSystem.colors.gray[100],
                }}
              >
                <Button
                  fullWidth
                  onClick={handleNextQuestion}
                  style={{
                    backgroundColor: designSystem.colors.brand.interactive,
                    borderRadius: designSystem.borderRadius.md,
                    padding: "14px",
                    fontSize: designSystem.typography.heading.fontSize,
                    fontWeight: 600,
                  }}
                >
                  {currentIndex < allEssays.length - 1
                    ? t("essay.nextQuestion")
                    : t("essay.finish")}
                </Button>
              </Box>
            )}
          </>
        )}
      </Box>
    </Page>
  );
};

export default EssayDetailPage;
