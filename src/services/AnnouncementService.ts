import { collection, query, where, orderBy, getDocs, CollectionReference, DocumentData } from "firebase/firestore";
import { db } from "@/firebase-config";
import { Announcement } from "@/types/Announcement";

export class AnnouncementService {
    // 1. Khởi tạo reference ngay tại đây
    private readonly announcementsColRef = collection(db, "announcements") as CollectionReference<Announcement, DocumentData>;

    async getActiveAnnouncements(): Promise<Announcement[]> {
        try {
            // 2. Sử dụng trực tiếp reference đã tạo, không dùng hàm collection() ở đây nữa
            const q = query(
                this.announcementsColRef,
                where("isActive", "==", true),
                orderBy("priority", "desc")
            );

            const querySnapshot = await getDocs(q);
            
            // 3. Map dữ liệu trả về
            return querySnapshot.docs.map(doc => ({
                ...doc.data(),
                id: doc.id,
            }));
        } catch (error) {
            console.error("Error fetching announcements:", error);
            return [];
        }
    }
}