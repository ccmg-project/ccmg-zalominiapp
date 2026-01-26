import { IUserRepository } from '@/repositories/IUserRepository';
import { UserModel } from '@/types/User';

/**
 * User Service
 * Service layer cho user-related business logic
 * Sử dụng Dependency Injection để tuân thủ SOLID principles
 */
export class UserService {
    constructor(private userRepository: IUserRepository) { }

    /**
     * Lấy user từ database dựa trên Zalo ID
     * @param zaloId - Zalo user ID từ Zalo SDK
     * @returns UserModel nếu tìm thấy, null nếu không tìm thấy
     */
    async getUserByZaloId(zaloId: string): Promise<UserModel | null> {
        return this.userRepository.getUserByZaloId(zaloId);
    }

    /**
     * Lấy user từ database dựa trên User ID
     * @param uid - User ID
     * @returns UserModel nếu tìm thấy, null nếu không tìm thấy
     */
    async getUserById(uid: string): Promise<UserModel | null> {
        return this.userRepository.getUserById(uid);
    }

    /**
     * Tạo user mới trong database từ thông tin Zalo
     * @param zaloId - Zalo user ID
     * @param zaloName - Tên user từ Zalo
     * @param zaloAvatar - Avatar URL từ Zalo (optional)
     * @returns UserModel của user mới tạo
     */
    async createUserFromZalo(
        zaloId: string,
        zaloName: string,
        zaloAvatar?: string
    ): Promise<UserModel> {
        try {
            const newUser: Partial<UserModel> = {
                zaloId: zaloId,
                userName: zaloName,
                avatar: zaloAvatar,
                email: '',
                phone: '',
                gender: ''
            };

            return await this.userRepository.createUser(newUser);
        } catch (error) {
            console.error('Error creating user from Zalo:', error);
            throw error;
        }
    }

    /**
     * Cập nhật thông tin user
     * @param uid - User ID
     * @param updates - Partial UserModel data để update
     * @returns UserModel đã được cập nhật
     */
    async updateUser(uid: string, updates: Partial<UserModel>): Promise<UserModel> {
        return this.userRepository.updateUser(uid, updates);
    }

    /**
     * Xóa user
     * @param uid - User ID
     * @returns true nếu xóa thành công
     */
    async deleteUser(uid: string): Promise<boolean> {
        return this.userRepository.deleteUser(uid);
    }
}
