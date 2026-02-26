import { apiRequest } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { Course } from "@/types/Course";
import { TopicItem } from "@/types/TopicItem";

/**
 * CourseService
 * Service layer để quản lý khóa học và chủ đề thông qua REST API.
 * Đã thay thế Firebase hoàn toàn.
 */
export class CourseService {
    /**
     * Lấy tất cả khóa học
     */
    async getAllCourse(): Promise<Course[]> {
        try {
            const response = await apiRequest<any>({
                url: API_ENDPOINTS.COURSES.BASE,
                method: 'GET',
                params: {
                    sort: 'createdAt',
                    order: 'asc'
                }
            });

            // Handle wrapped response if necessary
            const data = Array.isArray(response) ? response : (response.data || []);

            return data.map((item: any) => ({
                ...item,
                id: item._id || item.id,
                courseName: item.courseName || item.name, // Đồng bộ key name
            }));
        } catch (error) {
            console.error("Error fetching courses from API:", error);
            throw error;
        }
    }

    /**
     * Lấy danh sách chủ đề theo khóa học
     */
    async getTopicsByCourse(courseId: string): Promise<TopicItem[]> {
        try {
            const response = await apiRequest<any>({
                url: API_ENDPOINTS.COURSES.TOPICS(courseId),
                method: 'GET'
            });

            const data = Array.isArray(response) ? response : (response.data || []);

            return data.map((item: any) => ({
                ...item,
                id: item._id || item.id
            })) as TopicItem[];
        } catch (error) {
            console.error("Lỗi lấy topics từ API:", error);
            return [];
        }
    }
}