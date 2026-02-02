// ZaUI stylesheet
import "zmp-ui/zaui.css";
// Tailwind stylesheet
import "@/css/tailwind.scss";
// Your stylesheet
import "@/css/app.scss";

// React core
import React from "react";
import { createRoot } from "react-dom/client";

// Error Boundary
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";

// Mount the app
import { Layout } from "@/components/layout";

// Expose app configuration
import appConfig from "../app-config.json";

if (!window.APP_CONFIG) {
  window.APP_CONFIG = appConfig as any;
}

// Import Firebase app to verify connection
import { app } from "./firebase-config";

console.log("Firebase initialized:", app);

// Import debug utilities (development only)
import "@/utils/debugAuth";

const root = createRoot(document.getElementById("app")!);
root.render(
  React.createElement(ErrorBoundary, null, React.createElement(Layout))
);
