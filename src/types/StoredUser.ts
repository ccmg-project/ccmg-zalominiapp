import { UserModel } from './User';

/**
 * Type definition cho user data được lưu trong storage
 * Đây là serialized version của UserModel
 */
export interface StoredUser {
    uid: string;
    zaloId: string;
    userName: string;
    email?: string;
    phone?: string;
    avatar?: string;
    gender?: string;
    bod?: string; // Stored as ISO string
    createdAt?: string; // Stored as ISO string
    updatedAt?: string; // Stored as ISO string
}

/**
 * Convert UserModel to StoredUser (for storage)
 */
export function userToStoredUser(user: UserModel): StoredUser {
    // Helper to convert Date or Timestamp to ISO string
    const toISOString = (value: any): string | undefined => {
        if (!value) return undefined;
        if (value instanceof Date) return value.toISOString();
        if (typeof value === 'object' && 'toDate' in value) {
            // Firebase Timestamp
            return value.toDate().toISOString();
        }
        if (typeof value === 'string') return value;
        return undefined;
    };

    return {
        uid: user.uid,
        zaloId: user.zaloId,
        userName: user.userName,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        gender: user.gender,
        bod: user.bod?.toISOString(),
        createdAt: toISOString(user.createdAt),
        updatedAt: toISOString(user.updatedAt)
    };
}

/**
 * Convert StoredUser to UserModel (from storage)
 */
export function storedUserToUser(stored: StoredUser): UserModel {
    return {
        uid: stored.uid,
        zaloId: stored.zaloId,
        userName: stored.userName,
        email: stored.email || '',
        phone: stored.phone || '',
        avatar: stored.avatar,
        gender: stored.gender || '',
        bod: stored.bod ? new Date(stored.bod) : undefined,
        createdAt: stored.createdAt ? new Date(stored.createdAt) : new Date(),
        updatedAt: stored.updatedAt ? new Date(stored.updatedAt) : new Date()
    };
}
