import { db } from "@/firebase-config";
import {
    collection,
    getDocs,
    query,
    orderBy,
    DocumentData,
    CollectionReference
} from "firebase/firestore";
import { Course } from "@/types/Course";
import { TopicItem } from "@/types/TopicItem";

export class CourseService {
    private readonly coursesCollection = collection(db, "courses") as CollectionReference<Course, DocumentData>;

    async getAllCourse(): Promise<Course[]> {
        try {
            const q = query(
                this.coursesCollection,
                orderBy("createdAt", "asc")
            );

            const querySnapshot = await getDocs(q);

            return querySnapshot.docs.map(doc => ({
                ...doc.data(),
                id: doc.id,
            }));
        } catch (error) {
            console.error("Error fetching courses:", error);
            throw error;
        }
    }

    async getTopicsByCourse(courseId: string): Promise<TopicItem[]> {
        try {
            // Đường dẫn: courses -> [ID khóa học] -> topics
            const topicsRef = collection(db, "courses", courseId, "topics");
            const q = query(topicsRef, orderBy("createdAt", "asc"));
            const querySnapshot = await getDocs(q);

            return querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as TopicItem[];
        } catch (error) {
            console.error("Lỗi lấy topics:", error);
            return [];
        }
    }
}