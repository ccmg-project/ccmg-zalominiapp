import { atom } from 'jotai';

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
 * Atom lưu thông tin user từ Zalo SDK
 */
export const userAtom = atom<ZaloUserInfo | null>(null);

/**
 * Atom theo dõi trạng thái loading khi fetch user info
 */
export const userLoadingAtom = atom<boolean>(true);

/**
 * Atom lưu error message nếu có lỗi khi fetch user info
 */
export const userErrorAtom = atom<string | null>(null);
