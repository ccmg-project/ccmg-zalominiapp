/**
 * Interface cho Topic Item trong danh sách
 */
export interface TopicItem {
    id: string;
    topicName: string;   // Khớp với field trong ảnh Firestore
    description: string; // Khớp với field trong ảnh Firestore
    createdAt?: any;
    // Bạn có thể thêm các trường bổ sung cho UI
    status?: 'completed' | 'in_progress' | 'not_started'; 
}