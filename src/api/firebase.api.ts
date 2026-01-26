import { db } from '@/firebase-config';
import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    DocumentData,
    QueryConstraint
} from 'firebase/firestore';

/**
 * Firebase API Wrapper
 * Wrapper functions cho Firebase Firestore operations
 */

/**
 * Get document by ID
 */
export const getDocumentById = async <T = DocumentData>(
    collectionName: string,
    documentId: string
): Promise<T | null> => {
    try {
        const docRef = doc(db, collectionName, documentId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            return { id: docSnap.id, ...docSnap.data() } as T;
        }
        return null;
    } catch (error) {
        console.error(`Error getting document from ${collectionName}:`, error);
        throw error;
    }
};

/**
 * Get all documents from collection
 */
export const getAllDocuments = async <T = DocumentData>(
    collectionName: string
): Promise<T[]> => {
    try {
        const querySnapshot = await getDocs(collection(db, collectionName));
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as T[];
    } catch (error) {
        console.error(`Error getting documents from ${collectionName}:`, error);
        throw error;
    }
};

/**
 * Query documents with conditions
 */
export const queryDocuments = async <T = DocumentData>(
    collectionName: string,
    ...queryConstraints: QueryConstraint[]
): Promise<T[]> => {
    try {
        const q = query(collection(db, collectionName), ...queryConstraints);
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as T[];
    } catch (error) {
        console.error(`Error querying ${collectionName}:`, error);
        throw error;
    }
};

/**
 * Create document
 */
export const createDocument = async <T = DocumentData>(
    collectionName: string,
    data: Partial<T>,
    customId?: string
): Promise<T> => {
    try {
        const docRef = customId
            ? doc(db, collectionName, customId)
            : doc(collection(db, collectionName));

        await setDoc(docRef, data as DocumentData);

        return {
            id: docRef.id,
            ...data
        } as T;
    } catch (error) {
        console.error(`Error creating document in ${collectionName}:`, error);
        throw error;
    }
};

/**
 * Update document
 */
export const updateDocument = async <T = DocumentData>(
    collectionName: string,
    documentId: string,
    data: Partial<T>
): Promise<void> => {
    try {
        const docRef = doc(db, collectionName, documentId);
        await updateDoc(docRef, data as DocumentData);
    } catch (error) {
        console.error(`Error updating document in ${collectionName}:`, error);
        throw error;
    }
};

/**
 * Delete document
 */
export const deleteDocument = async (
    collectionName: string,
    documentId: string
): Promise<void> => {
    try {
        const docRef = doc(db, collectionName, documentId);
        await deleteDoc(docRef);
    } catch (error) {
        console.error(`Error deleting document from ${collectionName}:`, error);
        throw error;
    }
};

// Export query helpers
export { where, query };
