import { BannerImage } from '@/types/BannerImage';
import { AnnouncementData } from '@/components/AnnouncementBar';

/**
 * Mock Announcements cho development
 */
export const MOCK_ANNOUNCEMENTS: AnnouncementData[] = [
    {
        id: 1,
        message: "Kỳ thi CCQG sắp diễn ra vào ngày 15/1.",
        actionText: "Đăng ký ngay!",
        onActionClick: () => console.log("Click Đăng ký thi")
    },
    {
        id: 2,
        message: "Giảm giá 50% khóa học Flutter hôm nay.",
        actionText: "Săn deal",
        onActionClick: () => console.log("Click Săn deal")
    },
    {
        id: 3,
        message: "Bảo trì hệ thống vào 0h ngày mai.",
        // Thông báo này không có nút bấm
    }
];

/**
 * Mock Banner Images cho carousel
 */
export const MOCK_BANNERS: BannerImage[] = [
    {
        id: '1',
        imageUrl: 'https://images.unsplash.com/photo-1617042375876-a13e36732a04?q=80&w=2070&auto=format&fit=crop',
        title: 'Flutter Pro'
    },
    {
        id: '2',
        imageUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=2070&auto=format&fit=crop',
        title: 'React Native'
    }
];
