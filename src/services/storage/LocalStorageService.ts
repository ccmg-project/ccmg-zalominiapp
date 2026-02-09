import { IStorageService } from "./IStorageService";
import { storage } from "@/utils/storage";

/**
 * Concrete implementation của IStorageService sử dụng secure storage utility
 * Wrapper cho secure storage utility
 */
export class LocalStorageService implements IStorageService {
    /**
     * Lấy giá trị từ storage
     */
    getItem(key: string): string | null {
        return storage.getItem<string>(key);
    }

    /**
     * Lưu giá trị vào storage
     */
    setItem(key: string, value: string): void {
        try {
            localStorage.setItem(key, value);
        } catch (error) {
            console.error(`❌ Error setting item in localStorage (key: ${key}):`, error);
        }
    }

    /**
     * Xóa một item khỏi localStorage
     */
    removeItem(key: string): void {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error(`❌ Error removing item from localStorage (key: ${key}):`, error);
        }
    }

    /**
     * Xóa tất cả items khỏi localStorage
     */
    clear(): void {
        try {
            localStorage.clear();
        } catch (error) {
            console.error('❌ Error clearing localStorage:', error);
        }
    }
}
