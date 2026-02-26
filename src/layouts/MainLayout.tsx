import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getSystemInfo } from "zmp-sdk";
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
import { AppProps } from "zmp-ui/app";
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
import CoursesPage from "@/pages/CoursesPage";
import ExamPage from "@/pages/exams/ExamPage";
import QuizPage from "@/pages/exams/QuizPage";
import ResultPage from "@/pages/exams/ResultPage";
import EssayPage from "@/pages/essay/EssayPage";
import EssayDetailPage from "@/pages/essay/EssayDetailPage";
import ExamGuide from "@/pages/ExamGuide";
import ExamInfoPage from "@/pages/exams/ExamInfoPage";
import HistoryPage from "@/pages/history/HistoryPage";
import HistoryDetailPage from "@/pages/history/HistoryDetailPage";
// import { initSocket } from "@/services/socket";
// import { SocketListener } from "@/components/layout";

const AppContent = () => {
  // const { zaloUser } = useZaloUser();
  const [activeTab, setActiveTab] = useState("home");
  const location = useLocation();
  const navigate = useNavigate();
  const [sessionModalVisible, setSessionModalVisible] = useState(false);

  useEffect(() => {
    const handleSessionExpired = () => {
      setSessionModalVisible(true);
    };

    window.addEventListener("sessionExpired", handleSessionExpired as EventListener);
    return () => window.removeEventListener("sessionExpired", handleSessionExpired as EventListener);
  }, []);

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
        <Route path="/" element={<HomePage />}></Route>
        <Route path="/courses" element={<CoursesPage />}></Route>
        <Route path="/exam" element={<ExamPage />}></Route>
        <Route path="/exams/:examId/quiz" element={<QuizPage />}></Route>
        <Route path="/exams/:examId/result" element={<ResultPage />}></Route>
        <Route path="/exams/:examId/info" element={<ExamInfoPage />}></Route>
        <Route path="/history" element={<HistoryPage />}></Route>
        <Route path="/essay" element={<EssayPage />}></Route>
        <Route path="/essay/:id" element={<EssayDetailPage />}></Route>
        <Route path="/account" element={<Account />}></Route>

        <Route path="/account/term-of-use" element={<TermOfUse />}></Route>
        <Route path="/account/support" element={<CustomerSupport />}></Route>
        <Route path="/account/invite" element={<InviteFriend />}></Route>
        <Route path="/account/languages" element={<Languages />}></Route>
        <Route path="/account/exam-guide" element={<ExamGuide />}></Route>
        <Route path="/history/:id" element={<HistoryDetailPage />}></Route>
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
      <App theme={getSystemInfo().zaloTheme as AppProps["theme"]}>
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
