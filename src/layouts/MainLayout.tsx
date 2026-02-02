import { useState } from "react";
import { getSystemInfo } from "zmp-sdk";
import { AnimationRoutes, App, Route, ZMPRouter } from "zmp-ui";
import { AppProps } from "zmp-ui/app";
import SnackbarProvider from "zmp-ui/snackbar-provider";

import { BottomNav } from "@/components/navigation";
import ErrorBoundary from "@/components/layout/ErrorBoundary";
import HomePage from "@/pages/home/Home";
import {
  Account,
  CustomerSupport,
  TermOfUse,
  InviteFriend,
  Languages,
} from "@/pages/account";
import CoursesPage from "@/pages/CoursesPage";
import ExamPage from "@/pages/ExamPage";
import EssayPage from "@/pages/essay/EssayPage";
import EssayDetailPage from "@/pages/essay/EssayDetailPage";
import ExamGuide from "@/pages/ExamGuide";

const AppContent = () => {
  const [activeTab, setActiveTab] = useState("home");
  return (
    <>
      <AnimationRoutes>
        <Route path="/" element={<HomePage />}></Route>
        <Route path="/courses" element={<CoursesPage />}></Route>
        <Route path="/exam" element={<ExamPage />}></Route>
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

      <BottomNav activeTab={activeTab} onChange={setActiveTab} visible={true} />
    </>
  );
};

const MainLayout = () => {
  return (
    <ErrorBoundary>
      <App theme={getSystemInfo().zaloTheme as AppProps["theme"]}>
        <SnackbarProvider>
          <ZMPRouter>
            <AppContent />
          </ZMPRouter>
        </SnackbarProvider>
      </App>
    </ErrorBoundary>
  );
};
export default MainLayout;
