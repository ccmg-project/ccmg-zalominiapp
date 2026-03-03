import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  AnimationRoutes,
  App,
  Route,
  ZMPRouter,
  Box,
  Text,
  Button,
  Icon,
  useNavigate,
  Modal,
} from "zmp-ui";
import SnackbarProvider from "zmp-ui/snackbar-provider";
import { useAtom } from "jotai";
import { userErrorAtom } from "@/state/userState";

import { BottomNav } from "@/components/navigation";
import { shouldShowBottomNav } from "@/constants/navConfig";
import ErrorBoundary from "@/components/layout/ErrorBoundary";
import { AuthProvider } from "@/contexts";
import HomePage from "@/pages/home/Home";
import {
  Account,
  CustomerSupport,
  TermOfUse,
  InviteFriend,
  Languages,
} from "@/pages/account";
// import { useZaloUser } from "@/hooks/useZaloUser";

// ----- Pages -----
// import CoursesPage from "@/pages/CoursesPage";
import ExamPage from "@/pages/exams/ExamPage";
import QuizPage from "@/pages/exams/QuizPage";
import ResultPage from "@/pages/exams/ResultPage";
import EssayPage from "@/pages/essay/EssayPage";
import EssayDetailPage from "@/pages/essay/EssayDetailPage";
import ExamGuide from "@/pages/ExamGuide";
import ExamInfoPage from "@/pages/exams/ExamInfoPage";
import HistoryPage from "@/pages/history/HistoryPage";
import HistoryDetailPage from "@/pages/history/HistoryDetailPage";
import CommingSoonPage from "@/pages/CommingSoonPage";
// import { initSocket } from "@/services/socket";
// import { SocketListener } from "@/components/layout";

const AppContent = () => {
  // const { zaloUser } = useZaloUser();
  const location = useLocation();
  const navigate = useNavigate();
  const [sessionModalVisible, setSessionModalVisible] = useState(false);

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

  const [error] = useAtom(userErrorAtom);

  return (
    <>
      {error && (
        <Box className="bg-red-600 text-white p-3 fixed top-0 left-0 right-0 z-[10000] flex justify-between items-center shadow-lg safe-area-top">
          <Box className="flex items-center gap-2 flex-1">
            <Icon icon="zi-warning-solid" className="text-white" />
            <Text className="text-white text-sm font-medium">{error}</Text>
          </Box>
          <Button
            size="small"
            variant="tertiary"
            className="bg-white text-red-600 rounded-full px-3 h-8 min-w-[80px]"
            onClick={() => window.location.reload()}
          >
            Thử lại
          </Button>
        </Box>
      )}
      <AnimationRoutes>
        {/* === HOME === */}
        <Route path="/" element={<HomePage />} />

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

        {/* === COMING SOON (Features in development) === */}
        <Route path="/courses" element={<CommingSoonPage />} />
        <Route path="/flashcard" element={<CommingSoonPage />} />
        <Route path="/dictionary" element={<CommingSoonPage />} />
      </AnimationRoutes>

      <BottomNav
        activeTab={activeTab}
        onChange={setActiveTab}
        visible={shouldShowBottomNav(location.pathname)}
      />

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
    <ErrorBoundary>
      <App theme="light">
        <AuthProvider>
          <SnackbarProvider>
            <ZMPRouter>
              <AppContent />
            </ZMPRouter>
          </SnackbarProvider>
        </AuthProvider>
      </App>
    </ErrorBoundary>
  );
};
export default MainLayout;
