import { getSystemInfo } from "zmp-sdk";
import {
    AnimationRoutes,
    App,
    Route,
    ZMPRouter,
} from "zmp-ui";
import { AppProps } from "zmp-ui/app";

import HomePage from "@/pages/index";
import SnackbarProvider from "zmp-ui/snackbar-provider";
import ErrorBoundary from "@/components/ErrorBoundary";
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
                            </AnimationRoutes>
                        </ZMPRouter>
                    </SnackbarProvider>
                </App>
            </AuthProvider>
        </ErrorBoundary>
    );
};

export default MainLayout;
