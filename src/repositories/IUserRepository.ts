import { UserModel } from '@/types/User';

/**
 * Interface cho User Reader (Read-only operations)
 * Tuân thủ Interface Segregation Principle
 */
export interface IUserReader {
    /**
     * Lấy user từ database dựa trên Zalo ID
     * @param zaloId - Zalo user ID
     * @returns UserModel nếu tìm thấy, null nếu không tìm thấy
     */
    getUserByZaloId(zaloId: string): Promise<UserModel | null>;

    /**
     * Lấy user từ database dựa trên User ID
     * @param uid - User ID
     * @returns UserModel nếu tìm thấy, null nếu không tìm thấy
     */
    getUserById(uid: string): Promise<UserModel | null>;
}

/**
 * Interface cho User Writer (Write operations)
 * Tuân thủ Interface Segregation Principle
 */
export interface IUserWriter {
    /**
     * Tạo user mới trong database
     * @param user - Partial UserModel data
     * @returns UserModel của user mới tạo
     */
    createUser(user: Partial<UserModel>): Promise<UserModel>;

    /**
     * Cập nhật user trong database
     * @param uid - User ID
     * @param updates - Partial UserModel data để update
     * @returns UserModel đã được cập nhật
     */
    updateUser(uid: string, updates: Partial<UserModel>): Promise<UserModel>;

    /**
     * Xóa user từ database
     * @param uid - User ID
     * @returns true nếu xóa thành công
     */
    deleteUser(uid: string): Promise<boolean>;
}

/**
 * Interface cho User Repository (Full CRUD operations)
 * Kết hợp IUserReader và IUserWriter
 */
export interface IUserRepository extends IUserReader, IUserWriter { }

