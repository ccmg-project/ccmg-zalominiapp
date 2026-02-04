// src/services/socket.ts
import { io } from "socket.io-client";

export const initSocket = (userId: string) => {
  console.log("🔧 Initializing socket connection...");
  console.log("   - API URL:", import.meta.env.VITE_API_BASE_URL);
  console.log("   - User ID:", userId);

  const socket = io(import.meta.env.VITE_API_BASE_URL, {
    query: { userId },
    transports: ["websocket", "polling"],
  });

  socket.on("connect", () => {
    console.log("🔥 Socket connected:", socket.id);
  });

  socket.on("connect_error", (error) => {
    console.error("❌ Socket connection error:", error.message);
  });

  socket.on("disconnect", () => {
    console.log("❌ Socket disconnected");
  });

  // Note: Event handling is done in SocketListener component
  return socket;
};
