import { IStorageService } from './storage/IStorageService';

/**
 * Authentication Service
 * Service layer cho authentication-related business logic
 * Sử dụng Dependency Injection để tuân thủ SOLID principles
 */
export class AuthService {
    constructor(private storage: IStorageService) { }

    /**
     * Đăng xuất user
     * Clear user data from storage
     */
    async logout(): Promise<void> {
        try {
            this.storage.removeItem('user');
            this.storage.removeItem('zaloToken');
            console.log('✅ User logged out successfully');
        } catch (error) {
            console.error('❌ Error during logout:', error);
            throw error;
        }
    }

    /**
     * Kiểm tra trạng thái đăng nhập
     * @returns true nếu user đã đăng nhập
     */
    isAuthenticated(): boolean {
        const user = this.storage.getItem('user');
        return !!user;
    }

    /**
     * Lấy current user từ storage
     * @returns User data hoặc null
     */
    getCurrentUser(): any | null {
        const userStr = this.storage.getItem('user');
        if (!userStr) return null;

        try {
            return JSON.parse(userStr);
        } catch (error) {
            console.error('Error parsing user data:', error);
            return null;
        }
    }

    /**
     * Lưu user data vào storage
     * @param user - User data để lưu
     */
    saveUser(user: any): void {
        try {
            this.storage.setItem('user', JSON.stringify(user));
        } catch (error) {
            console.error('Error saving user data:', error);
            throw error;
        }
    }

    /**
     * Lưu Zalo token vào storage
     * @param token - Zalo access token
     */
    saveZaloToken(token: string): void {
        try {
            this.storage.setItem('zaloToken', token);
        } catch (error) {
            console.error('Error saving Zalo token:', error);
            throw error;
        }
    }

    /**
     * Lấy Zalo token từ storage
     * @returns Zalo token hoặc null
     */
    getZaloToken(): string | null {
        return this.storage.getItem('zaloToken');
    }
}
