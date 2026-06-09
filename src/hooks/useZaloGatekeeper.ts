import { useState } from "react";
import { useZaloUser } from "@/hooks/useZaloUser";
import { isRealName } from "@/utils/checkRealName";

export const useZaloGatekeeper = () => {
  const { zaloUser, backendUser, updateProfile } = useZaloUser();
  const isFullyLinked =
    isRealName(zaloUser?.name) && !!backendUser?.phoneNumber;

  const [showLinkModal, setShowLinkModal] = useState(false);
  const [isLinking, setIsLinking] = useState(false);
  const [pendingAction, setPendingAction] = useState<Function | null>(null);

  const requireLink = (action: Function) => {
    if (!isFullyLinked) {
      setPendingAction(() => action);
      setShowLinkModal(true);
      return;
    }
    action();
  };

  const handleLinkConfirm = async () => {
    setIsLinking(true);
    try {
      const success = await updateProfile();
      if (success) {
        setShowLinkModal(false);
        if (pendingAction) pendingAction(); // Tiếp tục hành động bị chặn
      }
    } finally {
      setIsLinking(false);
      setPendingAction(null);
    }
  };

  const cancelLink = () => {
    setShowLinkModal(false);
    setPendingAction(null);
  };

  return {
    showLinkModal,
    isLinking,
    requireLink,
    handleLinkConfirm,
    cancelLink,
    isFullyLinked,
  };
};
