import { collection, query, where, getDocs, getDoc, doc, setDoc, updateDoc, deleteDoc, serverTimestamp, Firestore } from 'firebase/firestore';
import { IUserRepository } from './IUserRepository';
import { UserModel } from '@/types/User';

/**
 * Firebase implementation của IUserRepository
 * Concrete implementation cho Firebase Firestore
 */
export class FirebaseUserRepository implements IUserRepository {
    private readonly collectionName = 'users';

    constructor(private db: Firestore) { }

    /**
     * Lấy user từ Firestore dựa trên Zalo ID
     */
    async getUserByZaloId(zaloId: string): Promise<UserModel | null> {
        try {
            const usersRef = collection(this.db, this.collectionName);
            const q = query(usersRef, where('zaloId', '==', zaloId));
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                console.log('User not found in Firestore for zaloId:', zaloId);
                return null;
            }

            const userDoc = querySnapshot.docs[0];
            const userData = userDoc.data();

            return {
                uid: userDoc.id,
                zaloId: userData.zaloId,
                userName: userData.userName,
                email: userData.email,
                phone: userData.phone,
                bod: userData.bod?.toDate(),
                gender: userData.gender,
                createdAt: userData.createdAt,
                updatedAt: userData.updatedAt
            } as UserModel;
        } catch (error) {
            console.error('Error fetching user from Firestore:', error);
            return null;
        }
    }

    /**
     * Lấy user từ Firestore dựa trên User ID
     */
    async getUserById(uid: string): Promise<UserModel | null> {
        try {
            const userRef = doc(this.db, this.collectionName, uid);
            const userSnapshot = await getDoc(userRef);

            if (!userSnapshot.exists()) {
                console.log('User not found in Firestore for uid:', uid);
                return null;
            }

            const userData = userSnapshot.data();
            return {
                uid: userSnapshot.id,
                zaloId: userData.zaloId,
                userName: userData.userName,
                email: userData.email,
                avatar: userData.avatar,
                phone: userData.phone,
                bod: userData.bod?.toDate(),
                gender: userData.gender,
                createdAt: userData.createdAt,
                updatedAt: userData.updatedAt
            } as UserModel;
        } catch (error) {
            console.error('Error fetching user by ID from Firestore:', error);
            return null;
        }
    }


    /**
     * Tạo user mới trong Firestore
     */
    async createUser(user: Partial<UserModel>): Promise<UserModel> {
        try {
            const userRef = doc(collection(this.db, this.collectionName));

            const newUser = {
                ...user,
                uid: userRef.id,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };

            await setDoc(userRef, newUser);
            console.log('✅ Created new user in Firestore:', newUser.userName);

            return {
                ...newUser,
                createdAt: new Date(),
                updatedAt: new Date()
            } as UserModel;
        } catch (error) {
            console.error('❌ Error creating user in Firestore:', error);
            throw error;
        }
    }

    /**
     * Cập nhật user trong Firestore
     */
    async updateUser(uid: string, updates: Partial<UserModel>): Promise<UserModel> {
        try {
            const userRef = doc(this.db, this.collectionName, uid);

            const updateData = {
                ...updates,
                updatedAt: serverTimestamp()
            };

            await updateDoc(userRef, updateData);
            console.log('✅ Updated user in Firestore:', uid);

            // Fetch updated user - SỬA: dùng getDoc thay vì query
            const userSnapshot = await getDoc(userRef);
            if (!userSnapshot.exists()) {
                throw new Error('User not found after update');
            }

            const userData = userSnapshot.data();
            return {
                uid: userSnapshot.id,
                zaloId: userData.zaloId,
                userName: userData.userName,
                email: userData.email,
                avatar: userData.avatar,
                phone: userData.phone,
                bod: userData.bod?.toDate(),
                gender: userData.gender,
                createdAt: userData.createdAt,
                updatedAt: userData.updatedAt
            } as UserModel;
        } catch (error) {
            console.error('❌ Error updating user in Firestore:', error);
            throw error;
        }
    }

    /**
     * Xóa user từ Firestore
     */
    async deleteUser(uid: string): Promise<boolean> {
        try {
            const userRef = doc(this.db, this.collectionName, uid);
            await deleteDoc(userRef);
            console.log('✅ Deleted user from Firestore:', uid);
            return true;
        } catch (error) {
            console.error('❌ Error deleting user from Firestore:', error);
            return false;
        }
    }
}
