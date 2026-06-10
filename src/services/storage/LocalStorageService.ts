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
  getItem<T>(key: string): T | null {
    return storage.getItem<T>(key);
  }

  /**
   * Lưu giá trị vào storage
   */
  setItem(key: string, value: string): void {
    try {
      storage.setItem(key, value);
    } catch (error) {
      console.error(
        `❌ Error setting item in storage (key: ${key}):`,
        error,
      );
    }
  }

  /**
   * Xóa một item khỏi storage
   */
  removeItem(key: string): void {
    try {
      storage.removeItem(key);
    } catch (error) {
      console.error(
        `❌ Error removing item from storage (key: ${key}):`,
        error,
      );
    }
  }

  /**
   * Xóa tất cả items khỏi storage
   */
  clear(): void {
    try {
      storage.clear();
    } catch (error) {
      console.error("❌ Error clearing storage:", error);
    }
  }
}
