import { useMemo, useEffect } from "react";
import { Page, Box } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import EssayHeader from "@/components/layout/EssayHeader";
import EssayCard from "@/components/sections/EssayCard";
import { useEssayService } from "@/hooks/useEssayService";
import { EssayGroup } from "@/types/Essay";
import { DesignedBy, Loading } from "@/components/common";
import { t } from "@/i18n";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useScrollRestoration } from "@/hooks/useScrollRestoration";
import { useAtom } from "jotai";
import { essayPageStateAtom } from "@/state/scrollState";
import { designSystem } from "@/constants/designSystem";
import { TourService } from "@/services/TourService";

const EssayPage = () => {
  const navigate = useNavigate();
  const [pageState, setPageState] = useAtom(essayPageStateAtom);
  const { scrollContainerRef, handleScroll: internalHandleScroll } =
    useScrollToTop(300);

  // Fetch essays from Firebase based on active tab
  const { essays, loading, error } = useEssayService(pageState.activeTab);

  // Start Tour after loading
  useEffect(() => {
    if (!loading && essays.length > 0) {
      TourService.start("essay");
    }
  }, [loading, essays.length]);

  // Restore scroll position
  const { savePosition } = useScrollRestoration(
    "essay-page",
    scrollContainerRef as any,
    !loading,
  );

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    internalHandleScroll(e);
    // Debounce or just save on scroll
    savePosition();
  };

  const setSearchQuery = (query: string) => {
    setPageState((prev) => ({ ...prev, searchQuery: query }));
  };

  const setActiveTab = (tab: EssayGroup) => {
    setPageState((prev) => ({ ...prev, activeTab: tab }));
  };

  const { searchQuery, activeTab } = pageState;

  // Filter essays based on search query
  const filteredEssays = useMemo(() => {
    if (searchQuery === "") return essays;

    return essays.filter(
      (essay) =>
        essay.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        essay.content.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [essays, searchQuery]);

  // Không giới hạn xem câu hỏi tự luận

  return (
    <Page
      className="relative flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      <EssayHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        showBack={true}
        onBack={() => navigate("/")}
      />

      {/* Content */}
      <Box
        id="tour-essay-list"
        ref={scrollContainerRef as any}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto pb-20 px-4 pt-4 no-scrollbar"
      >
        {loading ? (
          <Loading />
        ) : error ? (
          <Box className="text-center py-8">
            <p
              className="mb-2"
              style={{ color: designSystem.colors.text.error }}
            >
              ❌ {error}
            </p>
            <p
              className="text-sm"
              style={{ color: designSystem.colors.gray[500] }}
            >
              {t("essay.tryAgain")}
            </p>
          </Box>
        ) : filteredEssays.length > 0 ? (
          <>
            {filteredEssays.map((essay, index) => (
              <EssayCard
                key={essay.id}
                essay={essay}
                questionNumber={index + 1}
              />
            ))}
          </>
        ) : (
          <Box className="text-center py-8">
            <p style={{ color: designSystem.colors.gray[500] }}>
              {t("essay.noQuestions")}
            </p>
          </Box>
        )}

        <DesignedBy />
      </Box>

    </Page>
  );
};

export default EssayPage;
