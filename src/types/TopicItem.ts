/**
 * Interface cho Topic Item trong danh sách
 */
export interface TopicItem {
    id: string;
    number: string; // "01", "02", etc.
    title: string;
    status: 'learning' | 'completed' | 'not-started'; // Đang Học, Đã Học, Chưa Học
    courseType: 'basic' | 'advanced'; // Cơ sở hoặc Chuyên môn
}
