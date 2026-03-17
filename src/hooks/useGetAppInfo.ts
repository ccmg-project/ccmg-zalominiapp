import { useState, useEffect } from "react";
import { getAppInfo } from "zmp-sdk/apis";

export interface AppInfo {
  appUrl: string;
  description: string;
  logoUrl: string;
  name: string;
  qrCodeUrl: string;
  version: string;
}

export const useGetAppInfo = () => {
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchAppInfo = async () => {
      try {
        const info = await getAppInfo();
        setAppInfo(info as AppInfo);
      } catch (err) {
        console.error("Failed to get app info:", err);
        setError(err instanceof Error ? err : new Error("Unknown error fetching app info"));
      } finally {
        setLoading(false);
      }
    };

    fetchAppInfo();
  }, []);

  return { appInfo, loading, error };
};
