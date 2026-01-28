import { useState, useEffect } from 'react';
import { AnnouncementService } from '@/services/AnnouncementService';
import { Announcement } from '@/types/Announcement';

const announcementService = new AnnouncementService();

export const useAnnouncements = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAnnouncements = async () => {
    setLoading(true);
    const data = await announcementService.getActiveAnnouncements();
    setAnnouncements(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  return { announcements, loading, refresh: fetchAnnouncements };
};