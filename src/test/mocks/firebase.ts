/**
 * Mock Firebase services for testing
 */

// Mock Firestore
export const mockFirestore = {
    collection: jest.fn(),
    doc: jest.fn(),
    getDoc: jest.fn(),
    getDocs: jest.fn(),
    setDoc: jest.fn(),
    updateDoc: jest.fn(),
    deleteDoc: jest.fn(),
    query: jest.fn(),
    where: jest.fn(),
    serverTimestamp: jest.fn(() => new Date())
};

// Mock Firebase app
export const mockFirebaseApp = {
    name: '[DEFAULT]',
    options: {},
    automaticDataCollectionEnabled: false
};

// Mock Firestore instance
export const createMockFirestore = () => ({
    app: mockFirebaseApp,
    type: 'firestore'
});

// Helper to create mock document snapshot
export const createMockDocSnapshot = (data: any, id: string = 'test-id') => ({
    id,
    exists: () => !!data,
    data: () => data,
    ref: { id, path: `collection/${id}` }
});

// Helper to create mock query snapshot
export const createMockQuerySnapshot = (docs: any[]) => ({
    empty: docs.length === 0,
    size: docs.length,
    docs: docs.map((data, index) => createMockDocSnapshot(data, `doc-${index}`)),
    forEach: (callback: Function) => docs.forEach((data, index) =>
        callback(createMockDocSnapshot(data, `doc-${index}`))
    )
});

// Reset all mocks
export const resetFirebaseMocks = () => {
    Object.values(mockFirestore).forEach(mock => {
        if (typeof mock === 'function' && 'mockClear' in mock) {
            (mock as jest.Mock).mockClear();
        }
    });
};
