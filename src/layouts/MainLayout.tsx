import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  AnimationRoutes,
  App,
  Route,
  ZMPRouter,
  useNavigate,
  Modal,
} from "zmp-ui";
import SnackbarProvider from "zmp-ui/snackbar-provider";

import { BottomNav } from "@/components/navigation";
import {
  ScrollTopFAB,
  ChatbotToggle,
  ChatbotPanel,
  DictionaryModal,
} from "@/components/common";
import { shouldShowBottomNav } from "@/constants/navConfig";
import { AuthProvider } from "@/contexts";
import { examApi } from "@/api/examApi";
import HomePage from "@/pages/home/Home";
import { mockCourses } from "@/mock/data";
import {
  Account,
  CustomerSupport,
  TermOfUse,
  InviteFriend,
  Languages,
} from "@/pages/account";
import AppFeedback from "@/pages/account/AppFeedback";
// import { useZaloUser } from "@/hooks/useZaloUser";

// ----- Pages -----
// import CoursesPage from "@/pages/CoursesPage";
import ExamPage from "@/pages/exams/ExamPage";
import QuizPage from "@/pages/exams/QuizPage";
import { RegistrationFormsPage } from "@/pages/registration/RegistrationFormsPage";
import ResultPage from "@/pages/exams/ResultPage";
import EssayPage from "@/pages/essay/EssayPage";
import EssayDetailPage from "@/pages/essay/EssayDetailPage";
import ExamGuide from "@/pages/ExamGuide";
import ExamInfoPage from "@/pages/exams/ExamInfoPage";
import HistoryPage from "@/pages/history/HistoryPage";
import HistoryDetailPage from "@/pages/history/HistoryDetailPage";
import CommingSoonPage from "@/pages/CommingSoonPage";
import ShareCardPreview from "@/pages/exams/ShareCardPreview";
import CourseDetailPage from "@/pages/courses/CourseDetailPage";
import CourseSelectionPage from "@/pages/courses/CourseSelectionPage";
import TopicQuizPage from "@/pages/courses/PraticeCourseQuizPage";
import WrongQuestionsPage from "@/pages/wrongAnswers/WrongQuestionsPage";
import PracticeQuizPage from "@/pages/wrongAnswers/PracticeWrongAnswerPage";
import BookmarkedQuestionsPage from "@/pages/bookmarks/BookmarkedQuestionsPage";
import PraticeBookmarkQuizPage from "@/pages/bookmarks/PraticeBookmarkQuizPage";
import CourseHubPage from "@/pages/courses/CourseHubPage";
// import { initSocket } from "@/services/socket";
// import { SocketListener } from "@/components/layout";

const AppContent = () => {
  // const { zaloUser } = useZaloUser();
  const location = useLocation();
  const navigate = useNavigate();
  const [sessionModalVisible, setSessionModalVisible] = useState(false);

  // Prefetch exam list khi app khởi động — warm cache trước khi user vào tab Đề Thi
  useEffect(() => {
    examApi.getList().catch(() => {});
  }, []);

  // Giúp ảnh xuất hiện ngay tích tắc
  useEffect(() => {
    const preloadCourses = mockCourses.slice(0, 12);
    preloadCourses.forEach((course) => {
      if (course.thumbnail) {
        const img = new Image();
        img.src = course.thumbnail;
      }
    });
  }, []);

  // Routes yêu cầu đăng nhập → show modal khi session hết hạn
  const ROUTES_REQUIRING_AUTH = ["/history"];
  const locationRef = { current: location };
  locationRef.current = location;

  useEffect(() => {
    const handleSessionExpired = () => {
      const pathname = locationRef.current.pathname;
      const requiresAuth = ROUTES_REQUIRING_AUTH.some((r) =>
        pathname.startsWith(r),
      );
      if (requiresAuth) {
        setSessionModalVisible(true);
      }
    };

    window.addEventListener(
      "sessionExpired",
      handleSessionExpired as EventListener,
    );
    return () =>
      window.removeEventListener(
        "sessionExpired",
        handleSessionExpired as EventListener,
      );
  }, []);

  // Derive active tab from current pathname so back-nav keeps BottomNav in sync
  const getActiveTab = (pathname: string): string => {
    if (pathname.startsWith("/courses")) return "courses";
    if (pathname.startsWith("/exam")) return "exam";
    if (pathname.startsWith("/essay")) return "essay";
    if (pathname.startsWith("/account")) return "account";
    return "home";
  };

  const [activeTab, setActiveTab] = useState(() =>
    getActiveTab(location.pathname),
  );

  useEffect(() => {
    setActiveTab(getActiveTab(location.pathname));
  }, [location.pathname]);

  // Khởi tạo socket connection - DISABLED
  // useEffect(() => {
  //   if (zaloUser && zaloUser.id) {
  //     console.log("📡 Initializing socket for user:", zaloUser.id);
  //     const socket = initSocket(zaloUser.id);

  //     return () => {
  //       console.log("🔌 Disconnecting socket");
  //       socket.disconnect();
  //     };
  //   }
  // }, [zaloUser]);

  return (
    <>
      <AnimationRoutes>
        {/* === HOME === */}
        <Route path="/" element={<HomePage />} />

        <Route path="/dev/share-preview" element={<ShareCardPreview />}></Route>

        {/* === EXAMS === */}
        <Route path="/exam" element={<ExamPage />} />
        <Route path="/exams/:examId/info" element={<ExamInfoPage />} />
        <Route path="/exams/:examId/quiz" element={<QuizPage />} />
        <Route path="/exams/:examId/result" element={<ResultPage />} />

        {/* === HISTORY === */}
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/history/:id" element={<HistoryDetailPage />} />

        {/* === ESSAY === */}
        <Route path="/essay" element={<EssayPage />} />
        <Route path="/essay/:id" element={<EssayDetailPage />} />

        {/* === ACCOUNT === */}
        <Route path="/account" element={<Account />} />
        <Route path="/account/term-of-use" element={<TermOfUse />} />
        <Route path="/account/support" element={<CustomerSupport />} />
        <Route path="/account/invite" element={<InviteFriend />} />
        <Route path="/account/languages" element={<Languages />} />
        <Route path="/account/exam-guide" element={<ExamGuide />} />
        <Route path="/account/feedback" element={<AppFeedback />} />

        {/* === BOOKMARKS === */}
        <Route path="/bookmarks" element={<BookmarkedQuestionsPage />} />
        <Route
          path="/bookmarks/practice"
          element={<PraticeBookmarkQuizPage />}
        />

        {/* === WRONG QUESTIONS === */}
        <Route path="/wrong-questions" element={<WrongQuestionsPage />} />
        <Route
          path="/wrong-questions/practice"
          element={<PracticeQuizPage />}
        />

        {/* === REGISTRATION === */}
        <Route path="/registration" element={<RegistrationFormsPage />} />

        {/* === COURSES === */}
        <Route path="/courses" element={<CourseSelectionPage />} />
        <Route path="/courses/:courseIndex" element={<CourseHubPage />} />
        <Route
          path="/courses/:courseIndex/lessons"
          element={<CourseDetailPage />}
        />
        <Route
          path="/courses/:courseIndex/practice"
          element={<TopicQuizPage />}
        />

        {/* === COMMINGSOON PAGE === */}
        <Route path="/flashcard" element={<CommingSoonPage />} />
        <Route path="/dictionary" element={<CommingSoonPage />} />
        <Route path="/comming-soon" element={<CommingSoonPage />} />
      </AnimationRoutes>

      <BottomNav
        activeTab={activeTab}
        onChange={setActiveTab}
        visible={shouldShowBottomNav(location.pathname)}
      />

      <ScrollTopFAB />
      <ChatbotToggle />
      <ChatbotPanel />
      <DictionaryModal />

      <Modal
        visible={sessionModalVisible}
        title="Bạn chưa đăng nhập"
        description="Vui lòng đăng nhập lại để có trải nghiệm học tập và ôn thi tốt nhất."
        actions={[
          {
            text: "Quay lại trang chủ",
            onClick: () => {
              setSessionModalVisible(false);
              navigate("/");
            },
          },
        ]}
      />

      {/* Socket notification listener - DISABLED */}
      {/* {zaloUser && <SocketListener userId={zaloUser.id} />} */}
    </>
  );
};

const MainLayout = () => {
  return (
    // <ErrorBoundary>
    <App theme="light">
      <AuthProvider>
        <SnackbarProvider>
          <ZMPRouter>
            <AppContent />
          </ZMPRouter>
        </SnackbarProvider>
      </AuthProvider>
    </App>
    // </ErrorBoundary>
  );
};
export default MainLayout;
