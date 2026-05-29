import { useMemo, useEffect } from "react";
import { Page, Box, Button } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import EssayHeader from "@/components/layout/EssayHeader";
import EssayCard from "@/components/sections/EssayCard";
import { useEssayService } from "@/hooks/useEssayService";
import { EssayGroup } from "@/types/Essay";
import { DesignedBy, Loading, ZaloLinkModal } from "@/components/common";
import { t } from "@/i18n";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useScrollRestoration } from "@/hooks/useScrollRestoration";
import { useAtom } from "jotai";
import { essayPageStateAtom } from "@/state/scrollState";
import { designSystem } from "@/constants/designSystem";
import { TourService } from "@/services/TourService";
import { useZaloGatekeeper } from "@/hooks/useZaloGatekeeper";
import { RiLockUnlockLine } from "@remixicon/react";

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

  // Khởi tạo Gatekeeper
  const {
    isFullyLinked,
    showLinkModal,
    requireLink,
    cancelLink,
    handleLinkConfirm,
  } = useZaloGatekeeper();
  const FREE_LIMIT = 5; // Cho phép xem 5 câu đầu
  console.log(isFullyLinked);

  // Lọc ra danh sách miễn phí và danh sách mồi nhử
  const freeEssays = isFullyLinked
    ? filteredEssays
    : filteredEssays.slice(0, FREE_LIMIT);
  const teaserEssays = isFullyLinked
    ? []
    : filteredEssays.slice(FREE_LIMIT, FREE_LIMIT + 2);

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
            {freeEssays.map((essay, index) => (
              <EssayCard
                key={essay.id}
                essay={essay}
                questionNumber={index + 1}
              />
            ))}

            {/* Block Mồi Nhử (Teaser) bị làm nhòe */}
            {!isFullyLinked && teaserEssays.length > 0 && (
              <div className="relative mt-2 pb-6">
                {/* Các phần tử mồi bị làm mờ */}
                <div className="opacity-40 blur-[4px] pointer-events-none select-none">
                  {teaserEssays.map((essay, index) => (
                    <EssayCard
                      key={essay.id}
                      essay={essay}
                      questionNumber={FREE_LIMIT + index + 1}
                    />
                  ))}
                </div>

                {/* Khối Overlay kêu gọi hành động */}
                <div 
                  className="absolute inset-0 flex flex-col items-center justify-center pt-10"
                  style={{
                    background: `linear-gradient(to top, ${designSystem.colors.brand.background} 30%, ${designSystem.colors.brand.background}D9 70%, transparent 100%)`
                  }}
                >
                  <div className="bg-white px-6 py-5 rounded-2xl shadow-lg border border-blue-100 text-center max-w-[90%] w-full">
                    <RiLockUnlockLine
                      size={32}
                      className="mx-auto mb-3 text-blue-500"
                    />
                    <p className="font-bold text-gray-800 mb-1">
                      Mở khóa toàn bộ Bộ đề
                    </p>
                    <p className="text-sm text-gray-500 mb-4">
                      Còn {filteredEssays.length - FREE_LIMIT} câu hỏi đang chờ
                      bạn. Liên kết tài khoản Zalo để xem miễn phí.
                    </p>
                    <Button
                      fullWidth
                      className="font-semibold rounded-xl text-white"
                      style={{
                        backgroundColor: designSystem.colors.brand.primary,
                      }}
                      onClick={() => requireLink(() => {})}
                    >
                      Mở khóa ngay
                    </Button>
                  </div>
                </div>
              </div>
            )}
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

      {/* Modal Cấp Quyền Zalo */}
      <ZaloLinkModal
        visible={showLinkModal}
        onClose={cancelLink}
        onLink={handleLinkConfirm}
      />
    </Page>
  );
};

export default EssayPage;
