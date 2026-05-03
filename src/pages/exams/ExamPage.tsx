import { useState, useMemo, useEffect } from "react";
import { useAtom } from "jotai";
import { Page, Box, Text } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { examApi } from "@/api/examApi";
import { IExamListItem } from "@/types/Exam";
import {
  ExamHeader,
  ExamStatistics,
  ExamFilter,
  ExamList,
  ExamTabBar,
} from "@/components/exams";
import type { ExamCategory } from "@/components/exams";
import type { StatusFilter } from "@/components/exams/ExamFilter";
import type { SortFilter } from "@/components/exams/ExamFilter";
import { Loading, SearchBar, DesignedBy } from "@/components/common";
import { designSystem } from "@/constants/designSystem";
import { TourService } from "@/services/TourService";
import { completedExamIdsAtom } from "@/state/userState";
import { t } from "@/i18n";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useScrollRestoration } from "@/hooks/useScrollRestoration";
import { examPageStateAtom } from "@/state/scrollState";

/**
 * ExamPage Component
 * Displays list of available exams with statistics and filtering
 */
const ExamsPage = () => {
  const navigate = useNavigate();
  const { scrollContainerRef, handleScroll } = useScrollToTop(300);
  // rawExams: danh sách gốc từ API (không có isCompleted)
  const [rawExams, setRawExams] = useState<
    Omit<IExamListItem, "isCompleted">[]
  >([]);
  const [completedIds, setCompletedIds] = useAtom(completedExamIdsAtom);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [examPageState, setExamPageState] = useAtom(examPageStateAtom);
  const activeTab = examPageState.activeTab;
  const setActiveTab = (tab: ExamCategory) =>
    setExamPageState((prev) => ({ ...prev, activeTab: tab }));

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortBy, setSortBy] = useState<SortFilter>("default");
  const [searchTerm, setSearchTerm] = useState("");

  // Lấy danh sách đề thi, chỉ 1 lần khi mount
  useEffect(() => {
    const loadExams = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Chỉ await getList() — hiện list ngay, không chờ history API
        const data = await examApi.getList();
        setRawExams(data);
      } catch (err: any) {
        setError(err.message || t("exams.fetchError"));
      } finally {
        setIsLoading(false);
      }

      // Chạy nền — update trạng thái "đã hoàn thành" sau khi đề thi đã hiện
      examApi
        .getCompletedExamIds()
        .then((apiCompletedIds) => {
          // Merge với các ID đã có trong session (vừa nộp bài)
          setCompletedIds((prev) => new Set([...prev, ...apiCompletedIds]));
        })
        .catch(() => {
          // History lỗi không block UI
        });
    };

    loadExams();
  }, []); // chỉ chạy 1 lần — atom tự update khi submit

  // Khôi phục scroll sau khi list render xong
  const { savePosition } = useScrollRestoration(
    "exam-page",
    scrollContainerRef as React.RefObject<HTMLElement>,
    !isLoading && rawExams.length > 0,
  );

  // Derive isCompleted từ atom
  const exams: IExamListItem[] = useMemo(
    () =>
      rawExams.map((exam) => ({
        ...exam,
        isCompleted: completedIds.has(exam.id),
      })),
    [rawExams, completedIds],
  );

  // Start Tour sau khi load
  useEffect(() => {
    if (!isLoading && exams.length > 0) {
      TourService.start("exam");
    }
  }, [isLoading, exams.length]);

  // Sort
  const sortedExams = useMemo(() => {
    // tạo copy trước khi sort
    const items = [...exams];

    if (sortBy === "latest") {
      // Mới nhất: Z -> A
      return items.sort((a, b) =>
        b.name.localeCompare(a.name, undefined, { numeric: true }),
      );
    }

    // Mặc định hoặc Cũ nhất: A -> Z
    return items.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { numeric: true }),
    );
  }, [exams, sortBy]);

  // Filter category
  const filteredByCategory = useMemo(
    () => sortedExams.filter((exam) => exam.category === activeTab),
    [sortedExams, activeTab],
  );

  // Filter status
  const filteredByStatus = useMemo(() => {
    if (statusFilter === "completed")
      return filteredByCategory.filter((e) => e.isCompleted);
    if (statusFilter === "not_started")
      return filteredByCategory.filter((e) => !e.isCompleted);
    return filteredByCategory;
  }, [filteredByCategory, statusFilter]);

  // Filter search
  const statusFilteredExams = useMemo(() => {
    if (!searchTerm.trim()) return filteredByStatus;
    const lowerSearch = searchTerm.toLowerCase();
    return filteredByStatus.filter((exam) =>
      exam.name.toLowerCase().includes(lowerSearch),
    );
  }, [filteredByStatus, searchTerm]);

  // Statistics
  const totalExams = statusFilteredExams.length;
  const completedExams = useMemo(
    () => statusFilteredExams.filter((exam) => exam.isCompleted).length,
    [statusFilteredExams],
  );

  // Navigate to exam info
  const handleExamClick = (examId: string, courseId: string) => {
    navigate(`/exams/${examId}/info`, {
      state: { courseId },
    });
  };

  // Loading state
  if (isLoading) {
    return (
      <Page
        className="relative flex flex-col h-screen"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <ExamHeader title={t("exams.title")} />
        <Loading />
      </Page>
    );
  }

  // Error state
  if (error) {
    return (
      <Page
        className="relative flex flex-col h-screen"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <ExamHeader title={t("exams.title")} />
        <Box className="flex-1 flex items-center justify-center px-6">
          <Box className="text-center">
            <Text
              className="font-semibold mb-2"
              style={{ color: designSystem.colors.text.error }}
            >
              {t("exams.errorLoading")}
            </Text>
            <Text
              className="text-sm"
              style={{ color: designSystem.colors.text.secondary }}
            >
              {error}
            </Text>
          </Box>
        </Box>
      </Page>
    );
  }

  return (
    <Page
      className="relative flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      <ExamHeader 
        title={t("exams.title")} 
        showBack={true} 
        onBack={() => navigate("/")}
      />

      {/* Tab Bar — Cơ sở / Chuyên môn */}
      <ExamTabBar
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
      />

      {/* Content */}
      <Box
        ref={scrollContainerRef as any}
        onScroll={(e) => {
          handleScroll(e); // hiển thị nút scroll-to-top
          savePosition();  // lưu vị trí để restore khi back
        }}
        className="flex-1 overflow-y-auto pb-20 px-4 pt-4 no-scrollbar"
      >
        <ExamStatistics
          totalExams={totalExams}
          completedExams={completedExams}
        />

        {/* Search Bar */}
        <Box id="tour-exam-search" className="mb-4">
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder={t("exams.searchPlaceholder")}
          />
        </Box>


        <ExamFilter
          sortBy={sortBy}
          onSortChange={setSortBy}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
        />

        <ExamList
          exams={statusFilteredExams}
          onExamClick={handleExamClick}
          onExamHover={(id, courseId) => examApi.prefetchDetail(id, courseId)}
        />
        <DesignedBy />
      </Box>
    </Page>
  );
};

export default ExamsPage;
