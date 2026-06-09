import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Page, Box, Text } from "zmp-ui";
import HistoryHeader from "@/components/history/HistoryHeader";
import { ExamHistoryStatistics } from "@/components/history/ExamHistoryStatistics";
import { examApi } from "@/api/examApi";
import { IExamHistoryStatistics, IExamHistory } from "@/types/Exam";
import { useAuth } from "@/contexts";
import HistoryItem from "@/components/history/HistoryItem";
import { useTranslation } from "@/i18n";
import { SearchBar, TabBar } from "@/components/common";
import { designSystem } from "@/constants/designSystem";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useScrollRestoration } from "@/hooks/useScrollRestoration";

type HistoryStatusFilter = "all" | "pass" | "fail";

const HistoryPage = () => {
  const { t } = useTranslation();
  const HISTORY_TABS = [
    { key: "all", label: t("history.tabs.all") },
    { key: "pass", label: t("history.tabs.pass") },
    { key: "fail", label: t("history.tabs.fail") },
  ];
  const navigate = useNavigate();
  const { scrollContainerRef, handleScroll } = useScrollToTop(300);
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState<IExamHistoryStatistics>({
    totalExams: 0,
    averageScore: 0,
    passRate: 0,
  });
  const [historyList, setHistoryList] = useState<IExamHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<HistoryStatusFilter>("all");

  const { savePosition } = useScrollRestoration(
    "history-page",
    scrollContainerRef as React.RefObject<HTMLElement>,
    !loading && historyList.length > 0,
  );

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const [statsData, listData] = await Promise.all([
          examApi.getHistory(),
          examApi.getHistoryList(),
        ]);

        setStats(statsData);
        setHistoryList(listData);
      } catch (error) {
        console.error("Failed to fetch history data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchHistory();
    } else {
      setLoading(false);
      setStats({ totalExams: 0, averageScore: 0, passRate: 0 });
      setHistoryList([]);
    }
  }, [isAuthenticated, user?.id]);

  const filteredHistory = useMemo(() => {
    return historyList.filter((item) => {
      // 1. Filter by search term
      const matchesSearch = item.examName
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      // 2. Filter by status (70% threshold)
      const percentage = item.result.percentage || 0;
      let matchesStatus = true;
      if (statusFilter === "pass") {
        matchesStatus = percentage >= 70;
      } else if (statusFilter === "fail") {
        matchesStatus = percentage < 70;
      }

      return matchesSearch && matchesStatus;
    });
  }, [historyList, searchTerm, statusFilter]);

  return (
    <Page
      className="relative flex flex-col h-screen"
      style={{
        scrollbarGutter: "stable",
        backgroundColor: designSystem.colors.brand.background,
      }}
    >
      <HistoryHeader title={t("history.title")} showBack={true} />

      <Box
        ref={scrollContainerRef as any}
        onScroll={(e) => {
          handleScroll(e);
          savePosition();
        }}
        className="flex-1 overflow-y-auto p-4 pb-24 no-scrollbar"
      >
        {/* 1. Phần thống kê tổng quát */}
        <ExamHistoryStatistics
          totalExams={stats.totalExams}
          averageScore={stats.averageScore}
          passRate={stats.passRate}
        />

        {/* 2. Bộ lọc và Tìm kiếm */}
        <Box className="mt-6 mb-4">
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Tìm theo tên đề thi..."
            className="mb-3"
          />
          <TabBar
            tabs={HISTORY_TABS}
            activeTab={statusFilter}
            onTabChange={(tab: HistoryStatusFilter) => setStatusFilter(tab)}
            sticky={false}
          />
        </Box>

        {/* 3. Phần danh sách lịch sử chi tiết bên dưới */}
        <Box className="mt-4">
          <Box className="flex justify-between items-center mb-3">
            <Text
              className="font-bold"
              style={{ fontSize: designSystem.typography.heading.fontSize }}
            >
              {t("history.detailTitle")}
            </Text>
            {filteredHistory.length > 0 && (
              <Text
                style={{
                  fontSize: designSystem.typography.bodySm.fontSize,
                  color: designSystem.colors.text.muted,
                }}
              >
                ({filteredHistory.length})
              </Text>
            )}
          </Box>

          {loading ? (
            <Text
              className="text-center py-8"
              style={{ color: designSystem.colors.text.muted }}
            >
              {t("history.loading")}
            </Text>
          ) : filteredHistory.length > 0 ? (
            filteredHistory.map((item) => (
              <HistoryItem
                key={item.id}
                item={item}
                onClick={(clickedItem) => {
                  navigate(`/history/${clickedItem.id}`);
                }}
              />
            ))
          ) : (
            <Box
              className="bg-white p-8 text-center border"
              style={{
                borderRadius: designSystem.borderRadius.md,
                borderColor: designSystem.colors.gray[100],
                backgroundColor: designSystem.colors.background.primary,
              }}
            >
              <Text
                className="italic"
                style={{ color: designSystem.colors.text.muted }}
              >
                {searchTerm || statusFilter !== "all"
                  ? "Không tìm thấy lịch sử phù hợp"
                  : t("history.empty")}
              </Text>
            </Box>
          )}
        </Box>
      </Box>
    </Page>
  );
};

export default HistoryPage;
