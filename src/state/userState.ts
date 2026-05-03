import { atom } from "jotai";
import { StoredUser } from "../types/StoredUser";

/**
 * Interface cho thông tin user từ Zalo
 */
export interface ZaloUserInfo {
  id: string;
  name: string;
  avatar: string;
  followedOA?: boolean;
}

/**
 * Atom lưu thông tin user từ Zalo SDK (Basic Info)
 */
export const userAtom = atom<ZaloUserInfo | null>(null);

/**
 * Atom lưu thông tin user đầy đủ từ Backend (Persistent Info)
 */
export const backendUserAtom = atom<StoredUser | null>(null);

/**
 * Atom theo dõi trạng thái loading khi fetch user info
 */
export const userLoadingAtom = atom<boolean>(false);

/**
 * Atom lưu error message nếu có lỗi khi fetch user info
 */
export const userErrorAtom = atom<string | null>(null);

/**
 * Atom lưu Set các examId đã hoàn thành trong session.
 * Được khởi tạo từ API lúc load và cập nhật ngay khi submit bài.
 * → ExamPage reactive ngay mà không cần refetch.
 */
export const completedExamIdsAtom = atom<Set<string>>(new Set<string>());

/**
 * Atom theo dõi số lần click vào nút "Giải thích" trên toàn ứng dụng.
 * Dùng để kiểm soát việc yêu cầu số điện thoại vào lần click thứ 3.
 */
export const explanationClickCountAtom = atom<number>(0);
