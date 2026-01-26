import { IStorageService } from './IStorageService';

/**
 * Concrete implementation của IStorageService sử dụng localStorage
 * Wrapper cho browser localStorage API
 */
export class LocalStorageService implements IStorageService {
    /**
     * Lấy giá trị từ localStorage
     */
    getItem(key: string): string | null {
        try {
            return localStorage.getItem(key);
        } catch (error) {
            console.error(`❌ Error getting item from localStorage (key: ${key}):`, error);
            return null;
        }
    }

    /**
     * Lưu giá trị vào localStorage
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
