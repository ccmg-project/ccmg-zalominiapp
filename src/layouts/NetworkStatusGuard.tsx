import React, { useState, useEffect } from "react";
import { getNetworkType, onNetworkStatusChange } from "zmp-sdk/apis";
import { Box, Button, Text } from "zmp-ui";
import { RefreshCw } from "lucide-react";
import { designSystem } from "@/constants/designSystem";

import Lottie from "lottie-react";
import noInternetJSON from "@/assets/data/no-internet.json"; // Import file JSON hoạt ảnh
import { t } from "@/i18n";


interface NetworkStatusGuardProps {
  children: React.ReactNode;
}

// Hợp phần kiểm tra và hiển thị giao diện mất kết nối mạng
export const NetworkStatusGuard: React.FC<NetworkStatusGuardProps> = ({
  children,
}) => {
  const [isConnected, setIsConnected] = useState(true);
  const [isChecking, setIsChecking] = useState(false);

  // Hàm thực hiện kiểm tra trạng thái mạng chủ động qua API Zalo
  const checkConnection = (isManual = false) => {
    setIsChecking(true);
    const startTime = Date.now();

    getNetworkType({
      success: (res) => {
        // Trạng thái 'none' hoặc 'unknown' đại diện cho mất kết nối
        const connected =
          res.networkType !== "none" && res.networkType !== "unknown";

        // Thiết lập độ trễ tối thiểu 800ms nếu gọi thủ công để tạo trải nghiệm mượt mà
        const elapsedTime = Date.now() - startTime;
        const delay = isManual ? Math.max(0, 800 - elapsedTime) : 0;

        setTimeout(() => {
          setIsConnected(connected);
          setIsChecking(false);
        }, delay);
      },
      fail: () => {
        // Dự phòng bằng navigator.onLine nếu Zalo API trả về lỗi
        const elapsedTime = Date.now() - startTime;
        const delay = isManual ? Math.max(0, 800 - elapsedTime) : 0;

        setTimeout(() => {
          setIsConnected(navigator.onLine);
          setIsChecking(false);
        }, delay);
      },
    });
  };

  // Thiết lập các cổng lắng nghe thay đổi mạng
  useEffect(() => {
    // Kiểm tra kết nối khi mount hợp phần (không tạo độ trễ)
    checkConnection(false);

    // Lắng nghe thay đổi trạng thái qua API của Zalo SDK
    onNetworkStatusChange((res) => {
      setIsConnected(res.isConnected);
    });

    // Lắng nghe thêm các sự kiện mạng mặc định của hệ thống webview
    const handleOnline = () => setIsConnected(true);
    const handleOffline = () => setIsConnected(false);

    // Tự động kiểm tra lại mạng khi người dùng quay lại app (chuyển tab hoặc từ app khác vào)
    const handleResume = () => {
      if (document.visibilityState === "visible") {
        console.log("📱 App resumed (visibilitychange), checking network...");
        // Trì hoãn nhẹ 600ms để kết nối mạng của hệ điều hành được tái thiết lập khi mở lại app
        setTimeout(() => {
          checkConnection(false);
        }, 600);
      }
    };

    const handleFocus = () => {
      console.log("📱 App focused, checking network...");
      setTimeout(() => {
        checkConnection(false);
      }, 600);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    document.addEventListener("visibilitychange", handleResume);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      document.removeEventListener("visibilitychange", handleResume);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  if (isConnected) {
    return <>{children}</>;
  }

  return (
    <Box
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center p-6 text-center"
      style={{
        backgroundColor: designSystem.colors.background.secondary,
      }}
    >
      {/* Hoạt ảnh Lottie động hiển thị mất mạng */}
      <Box className="w-64 h-64 mb-4">
        <Lottie
          animationData={noInternetJSON}
          loop
          autoplay
          style={{ width: "100%", height: "100%" }}
        />
      </Box>

      {/* Tiêu đề lỗi */}
      <Text
        className="font-extrabold text-[22px] mb-3"
        style={{ color: designSystem.colors.text.primary }}
      >
        {t("errors.networkStatus.title")}
      </Text>

      {/* Chi tiết hướng dẫn */}
      <Text
        className="text-[14px] leading-relaxed max-w-[280px] mb-8"
        style={{ color: designSystem.colors.text.secondary }}
      >
        {t("errors.networkStatus.description")}
      </Text>

      <Button
        onClick={() => checkConnection(true)}
        disabled={isChecking}
        className="w-full max-w-[200px] h-12 rounded-xl font-bold active:scale-95 transition-all shadow-md"
        style={{
          backgroundColor: designSystem.colors.brand.blue,
          color: designSystem.colors.text.white,
        }}
      >
        <Box className="flex items-center justify-center gap-2 w-full h-full">
          <RefreshCw
            size={16}
            className={isChecking ? "animate-spin" : ""}
          />
          <span>
            {isChecking
              ? t("errors.networkStatus.checking")
              : t("errors.networkStatus.retry")}
          </span>
        </Box>
      </Button>
    </Box>
  );
};
