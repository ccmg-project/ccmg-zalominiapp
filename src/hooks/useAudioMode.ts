import { useState, useCallback } from "react";
import { storage, STORAGE_KEYS } from "@/utils/storage";

const STORAGE_KEY = STORAGE_KEYS.AUDIO_MUTED;

// Hook quản lý trạng thái mute audio, lưu vào storage để persist qua các phiên
export const useAudioMode = () => {
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    return storage.getItem(STORAGE_KEY) === "true";
  });

  // Toggle trạng thái mute và lưu lại vào storage
  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      storage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  }, []);

  // Gán trực tiếp trạng thái mute và lưu lại vào storage
  const setMuted = useCallback((muted: boolean) => {
    storage.setItem(STORAGE_KEY, String(muted));
    setIsMuted(muted);
  }, []);

  return { isMuted, toggleMute, setMuted };
};
