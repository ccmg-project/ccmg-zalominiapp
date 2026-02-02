import {
  collection,
  getDocs,
  query,
  where,
  QuerySnapshot,
  DocumentData,
  doc,
  getDoc
} from "firebase/firestore";
import { db } from "@/firebase-config";
import { Essay } from "@/types/Essay";
export class EssayService {
  private readonly essaysColRef = collection(db, "essays");

  async getAll(): Promise<Essay[]> {
    const querySnapshot: QuerySnapshot<DocumentData> = await getDocs(this.essaysColRef);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Essay));
  }

  async getByCategory(categoryName: string): Promise<Essay[]> {
    try {
      // Khởi tạo query với điều kiện lọc
      const q = query(this.essaysColRef, where("category", "==", categoryName));

      const querySnapshot: QuerySnapshot<DocumentData> = await getDocs(q);

      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Essay));
    } catch (error) {
      console.error("Error fetching essays by category:", error);
      throw error;
    }
  }

  async getByGroup(group: string): Promise<Essay[]> {
    try {
      const q = query(this.essaysColRef, where("group", "==", group));
      const querySnapshot: QuerySnapshot<DocumentData> = await getDocs(q);

      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Essay));
    } catch (error) {
      console.error("Error fetching essays by group:", error);
      throw error;
    }
  }

  async getById(id: string): Promise<Essay | null> {
    const docRef = doc(db, "essays", id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Essay;
    }
    return null;
  }
}