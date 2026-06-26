import { useState, useEffect } from 'react';
import { announcementApi } from '@/api/annoucementApi';
import { Announcement } from '@/types/Announcement';

// Hook hỗ trợ quản lý trạng thái tải và hiển thị danh sách thông báo
export const useAnnouncements = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  // Gọi API lấy danh sách thông báo và cập nhật trạng thái hiển thị
  const fetchAnnouncements = async () => {
    setLoading(true);
    const data = await announcementApi.getActiveAnnouncements();
    setAnnouncements(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  return { announcements, loading, refresh: fetchAnnouncements };
};