import React, { useEffect, useState } from "react";
import { Modal, useSnackbar } from "zmp-ui";
import { initSocket } from "@/services/socket";

interface SocketListenerProps {
  userId: string;
}

const SocketListener: React.FC<SocketListenerProps> = ({ userId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const { openSnackbar } = useSnackbar();

  useEffect(() => {
    if (!userId) return;

    const socket = initSocket(userId);

    // Lắng nghe sự kiện nhắc nhở
    socket.on("onExamReminder", (data) => {
      console.log("🔔 Socket nhận tin:", data);

      // Cách 1: Hiện Modal (Dùng cho thông báo quan trọng)
      setMessage(data.message);
      setIsOpen(true);
    });

    return () => {
      socket.disconnect();
    };
  }, [userId, openSnackbar]);

  return (
    <Modal
      visible={isOpen}
      title="Thông báo nhắc hẹn"
      onClose={() => setIsOpen(false)}
      verticalActions
      description={message}
    >
      <div className="p-4">
        <p>
          Đã đến giờ luyện đề để chuẩn bị cho kỳ thi CCHNMG BĐS rồi! Bạn hãy bắt
          đầu ngay nhé. 💪
        </p>
      </div>
    </Modal>
  );
};

export default SocketListener;
