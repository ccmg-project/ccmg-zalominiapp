import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getSystemInfo } from "zmp-sdk";
import { AnimationRoutes, App, Route, ZMPRouter } from "zmp-ui";
import { AppProps } from "zmp-ui/app";
import SnackbarProvider from "zmp-ui/snackbar-provider";

import { BottomNav } from "@/components/navigation";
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
// import { initSocket } from "@/services/socket";
// import { SocketListener } from "@/components/layout";

const AppContent = () => {
  // const { zaloUser } = useZaloUser();
  const [activeTab, setActiveTab] = useState("home");
  const location = useLocation();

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
        <Route path="/" element={<HomePage />}></Route>
        <Route path="/courses" element={<CoursesPage />}></Route>
        <Route path="/exam" element={<ExamPage />}></Route>
        <Route path="/exams/:examId/quiz" element={<QuizPage />}></Route>
        <Route path="/exams/:examId/result" element={<ResultPage />}></Route>
        <Route path="/exams/:examId/info" element={<ExamInfoPage />}></Route>
        <Route path="/history" element={<EssayPage />}></Route>
        <Route path="/essay" element={<EssayPage />}></Route>
        <Route path="/essay/:id" element={<EssayDetailPage />}></Route>
        <Route path="/account" element={<Account />}></Route>

        <Route path="/account/term-of-use" element={<TermOfUse />}></Route>
        <Route path="/account/support" element={<CustomerSupport />}></Route>
        <Route path="/account/invite" element={<InviteFriend />}></Route>
        <Route path="/account/languages" element={<Languages />}></Route>
        <Route path="/account/exam-guide" element={<ExamGuide />}></Route>
      </AnimationRoutes>

      <BottomNav
        activeTab={activeTab}
        onChange={setActiveTab}
        visible={!location.pathname.includes("/quiz")}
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
