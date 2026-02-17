/**
 * Interface cho Storage Service
 * Abstraction layer cho storage operations (localStorage, sessionStorage, etc.)
 * Tuân thủ Dependency Inversion Principle
 */
export interface IStorageService {
    /**
     * Lấy giá trị từ storage
     * @param key - Storage key
     * @returns Giá trị đã parse (T) hoặc null nếu không tìm thấy
     */
    getItem<T>(key: string): T | null;


    /**
     * Lưu giá trị vào storage
     * @param key - Storage key
     * @param value - Giá trị cần lưu
     */
    setItem(key: string, value: string): void;

    /**
     * Xóa một item khỏi storage
     * @param key - Storage key
     */
    removeItem(key: string): void;

    /**
     * Xóa tất cả items khỏi storage
     */
    clear(): void;
}
