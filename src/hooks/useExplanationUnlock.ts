import { useState } from "react";
import { useAtom } from "jotai";
import { useSnackbar } from "zmp-ui";
import { useZaloUser } from "./useZaloUser";
import { useAdVideo } from "./useAdVideo";
import { usePageAdRateLimit } from "./usePageAdRateLimit";
import { explanationClickCountAtom } from "@/state/userState";
import { serviceContainer } from "@/services/ServiceContainer";
import { t } from "@/i18n";

export const useExplanationUnlock = () => {
  const [showExplanation, setShowExplanation] = useState(false);
  const [unlockedExplanations, setUnlockedExplanations] = useState<string[]>([]);
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [showAdModal, setShowAdModal] = useState(false);
  const [isRequestingPhone, setIsRequestingPhone] = useState(false);

  // Re-using existing hooks
  const { hasPhone, requestPhoneNumber } = useZaloUser();
  const { shouldShowAd, recordAdShown, incrementViewCount } = usePageAdRateLimit();
  const { videoUrl: adVideoUrl, refreshAd } = useAdVideo();
  const [explanationClickCount, setExplanationClickCount] = useAtom(explanationClickCountAtom);
  const { openSnackbar } = useSnackbar();

  const unlock = (questionId: string) => {
    setUnlockedExplanations((prev) => [...prev, questionId]);
    setShowExplanation(true);
  };

  const handleExplanationClick = (questionId: string) => {
    if (showExplanation) {
      setShowExplanation(false);
      return;
    }

    // 1. Phone sharing logic (3rd click)
    if (!hasPhone) {
      if (explanationClickCount >= 2) {
        if (serviceContainer.authService.isAuthenticated()) {
          setShowPhoneModal(true);
        } else {
          openSnackbar({ text: t("support.loginToLinkPhone"), type: "warning" });
        }
        return;
      } else {
        setExplanationClickCount((prev) => prev + 1);
      }
    }

    // 2. Unlock logic
    if (unlockedExplanations.includes(questionId)) {
      setShowExplanation(true);
    } else {
      if (shouldShowAd()) {
        refreshAd();
        setShowAdModal(true);
      } else {
        incrementViewCount();
        unlock(questionId);
      }
    }
  };

  const handlePhoneRequest = async (questionId: string) => {
    setIsRequestingPhone(true);
    try {
      const success = await requestPhoneNumber();
      if (success) {
        setShowPhoneModal(false);
        unlock(questionId);
        openSnackbar({ text: t("support.linkPhoneSuccess"), type: "success" });
      } else {
        openSnackbar({ text: t("support.linkPhoneError"), type: "warning" });
      }
    } catch (error) {
      openSnackbar({ text: t("support.errorTryAgain"), type: "error" });
    } finally {
      setIsRequestingPhone(false);
    }
  };

  const handleAdFinished = (questionId: string) => {
    unlock(questionId);
    recordAdShown();
  };

  return {
    showExplanation,
    setShowExplanation,
    unlockedExplanations,
    showPhoneModal,
    setShowPhoneModal,
    showAdModal,
    setShowAdModal,
    isRequestingPhone,
    adVideoUrl,
    handleExplanationClick,
    handlePhoneRequest,
    handleAdFinished,
  };
};
