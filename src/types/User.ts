import { Timestamp } from 'firebase/firestore';

export interface UserModel {
    uid: string;
    zaloId: string; // Required - unique identifier from Zalo
    userName: string;
    email?: string; // Optional - user may not have email yet
    avatar?: string; // Avatar URL from Zalo
    bod?: Date;
    gender?: string;
    phone?: string;
    createdAt?: Timestamp | Date;
    updatedAt?: Timestamp | Date;
}
