import { useState, useEffect } from "react";
import { Page, Box, Button } from "zmp-ui";
import { useNavigate, useParams } from "react-router-dom";
import { serviceContainer } from "@/services/ServiceContainer";
import { Essay } from "@/types/Essay";
import { Loading } from "@/components/common";
import useElementHeight from "@/hooks/useElementHeight";
import PageHeader from "@/components/common/PageHeader";
import { t } from "@/i18n";

const EssayDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [essay, setEssay] = useState<Essay | null>(null);
  const [loading, setLoading] = useState(true);
  const [allEssays, setAllEssays] = useState<Essay[]>([]);
  const [headerRef, headerHeight] = useElementHeight();
  console.log(headerHeight);

  useEffect(() => {
    const fetchEssay = async () => {
      if (!id) return;

      try {
        setLoading(true);
        // Fetch current essay
        const essayData = await serviceContainer.essayService.getById(id);
        setEssay(essayData);

        // Fetch all essays in the same group for navigation
        if (essayData) {
          const groupEssays = await serviceContainer.essayService.getByGroup(
            essayData.group,
          );
          setAllEssays(groupEssays);
        }
      } catch (error) {
        console.error("Error fetching essay:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEssay();
  }, [id]);

  const handleNextQuestion = () => {
    if (!essay || allEssays.length === 0) return;

    // Find current essay index
    const currentIndex = allEssays.findIndex((e) => e.id === essay.id);

    // Navigate to next essay or back to list if last
    if (currentIndex < allEssays.length - 1) {
      const nextEssay = allEssays[currentIndex + 1];
      navigate(`/essay/${nextEssay.id}`);
    } else {
      // Last question, go back to list
      navigate("/essay");
    }
  };

  if (loading) {
    return (
      <Page style={{ backgroundColor: "#EEF5FA" }}>
        <PageHeader title={t("essay.detailTitle")} showBackIcon={true} />
        <Box className="flex justify-center items-center h-screen">
          <Loading />
        </Box>
      </Page>
    );
  }

  if (!essay) {
    return (
      <Page style={{ backgroundColor: "#EEF5FA" }}>
        <PageHeader title={t("essay.detailTitle")} showBackIcon={true} />
        <Box className="flex justify-center items-center h-screen">
          <p className="text-red-500">{t("essay.notFound")}</p>
        </Box>
      </Page>
    );
  }

  return (
    <Page
      className="flex flex-col h-screen"
      style={{ backgroundColor: "#EEF5FA" }}
    >
      <div ref={headerRef}>
        <PageHeader
          title={t("essay.detailTitle")}
          showBackIcon={true}
          onBackClick={() => navigate(-1)}
          backgroundColor="#FFFFFF"
          className="essay-detail-header pb-4"
          style={{ borderBottom: "1px solid #E5E7EB" }}
        />
      </div>

      <Box
        className="flex-1 overflow-y-auto pb-24 px-4 no-scrollbar"
        style={{ paddingTop: headerHeight }}
      >
        {/* Category Header */}
        <Box className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
          <Box className="flex items-center gap-2 mb-3">
            <span
              className="text-xs font-bold px-3 py-1.5 rounded-lg uppercase tracking-wide"
              style={{
                backgroundColor: "#EEF5FA",
                color: "#7A9AB5",
              }}
            >
              {essay.category}
            </span>
          </Box>
          <p className="text-gray-900 text-base font-medium leading-relaxed">
            {essay.content}
          </p>
        </Box>

        {/* Key Points Section */}
        {essay.keywords && essay.keywords.length > 0 && (
          <Box className="bg-white rounded-2xl p-5 mb-4 shadow-sm">
            <h3 className="text-gray-800 font-bold mb-4 flex items-center gap-2">
              <span className="text-xl">💡</span> {t("essay.suggestions")}
            </h3>
            <ul className="space-y-3">
              {essay.keywords.map((keyword, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#F9FAFB] transition-colors"
                >
                  <span
                    className="flex-shrink-0 w-2 h-2 rounded-full mt-2"
                    style={{ backgroundColor: "#7A9AB5" }}
                  />
                  <span className="text-gray-700 leading-relaxed">
                    {keyword}
                  </span>
                </li>
              ))}
            </ul>
          </Box>
        )}
      </Box>

      {/* Next Question Button */}
      <Box
        className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 z-50"
        style={{ height: "min-content" }}
      >
        <Button
          fullWidth
          onClick={handleNextQuestion}
          style={{
            backgroundColor: "#7A9AB5",
            borderRadius: "12px",
            padding: "14px",
            fontSize: "16px",
            fontWeight: 600,
          }}
        >
          {allEssays.findIndex((e) => e.id === essay.id) < allEssays.length - 1
            ? t("essay.nextQuestion")
            : t("essay.finish")}
        </Button>
      </Box>
    </Page>
  );
};

export default EssayDetailPage;
