import { getSystemInfo } from "zmp-sdk";
import {
    AnimationRoutes,
    App,
    Route,
    ZMPRouter,
} from "zmp-ui";
import { AppProps } from "zmp-ui/app";

import HomePage from "@/pages/index";
import CoursesPage from "@/pages/CoursesPage";
import ExamPage from "@/pages/ExamPage";
import HistoryPage from "@/pages/HistoryPage";
import AccountPage from "@/pages/AccountPage";
import SnackbarProvider from "zmp-ui/snackbar-provider";
import { ErrorBoundary } from "@/components/layout";
import { AuthProvider } from "@/contexts";

/**
 * Main Layout Component
 * Wraps the entire app with providers and routing
 */
const MainLayout = () => {
    return (
        <ErrorBoundary>
            <AuthProvider>
                <App theme={getSystemInfo().zaloTheme as AppProps["theme"]}>
                    <SnackbarProvider>
                        <ZMPRouter>
                            <AnimationRoutes>
                                <Route path="/" element={<HomePage />}></Route>
                                <Route path="/courses" element={<CoursesPage />}></Route>
                                <Route path="/exam" element={<ExamPage />}></Route>
                                <Route path="/history" element={<HistoryPage />}></Route>
                                <Route path="/account" element={<AccountPage />}></Route>
                            </AnimationRoutes>
                        </ZMPRouter>
                    </SnackbarProvider>
                </App>
            </AuthProvider>
        </ErrorBoundary>
    );
};

export default MainLayout;
