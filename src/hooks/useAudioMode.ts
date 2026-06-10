import { useState, useCallback } from "react";

const STORAGE_KEY = "ccmg_audio_muted";

// Hook quản lý trạng thái mute audio, lưu vào localStorage để persist qua các phiên
export const useAudioMode = () => {
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEY) === "true";
  });

  // Toggle trạng thái mute và lưu lại vào localStorage
  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  }, []);

  // Gán trực tiếp trạng thái mute và lưu lại vào localStorage
  const setMuted = useCallback((muted: boolean) => {
    localStorage.setItem(STORAGE_KEY, String(muted));
    setIsMuted(muted);
  }, []);

  return { isMuted, toggleMute, setMuted };
};
