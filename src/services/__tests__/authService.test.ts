import { AuthService } from '../authService';
import { IStorageService } from '../storage/IStorageService';
import { StoredUser } from '@/types/StoredUser';

describe('AuthService', () => {
    let authService: AuthService;
    let mockStorage: jest.Mocked<IStorageService>;

    beforeEach(() => {
        // Create mock storage
        mockStorage = {
            getItem: jest.fn(),
            setItem: jest.fn(),
            removeItem: jest.fn(),
            clear: jest.fn()
        };

        authService = new AuthService(mockStorage);
    });

    describe('logout', () => {
        it('should clear user and token from storage', async () => {
            await authService.logout();

            expect(mockStorage.removeItem).toHaveBeenCalledWith('user');
            expect(mockStorage.removeItem).toHaveBeenCalledWith('zaloToken');
        });

        it('should throw error if storage fails', async () => {
            const error = new Error('Storage error');
            mockStorage.removeItem.mockImplementation(() => {
                throw error;
            });

            await expect(authService.logout()).rejects.toThrow('Storage error');
        });
    });

    describe('isAuthenticated', () => {
        it('should return true when user exists in storage', () => {
            mockStorage.getItem.mockReturnValue('{"uid":"123"}');

            const result = authService.isAuthenticated();

            expect(result).toBe(true);
            expect(mockStorage.getItem).toHaveBeenCalledWith('user');
        });

        it('should return false when user does not exist', () => {
            mockStorage.getItem.mockReturnValue(null);

            const result = authService.isAuthenticated();

            expect(result).toBe(false);
        });
    });

    describe('getCurrentUser', () => {
        it('should return parsed user when valid data exists', () => {
            const mockUser: StoredUser = {
                uid: 'user-123',
                zaloId: 'zalo-123',
                userName: 'Test User',
                email: 'test@example.com'
            };

            mockStorage.getItem.mockReturnValue(JSON.stringify(mockUser));

            const result = authService.getCurrentUser();

            expect(result).toEqual(mockUser);
        });

        it('should return null when no user in storage', () => {
            mockStorage.getItem.mockReturnValue(null);

            const result = authService.getCurrentUser();

            expect(result).toBeNull();
        });

        it('should return null when JSON parse fails', () => {
            mockStorage.getItem.mockReturnValue('invalid json');

            const result = authService.getCurrentUser();

            expect(result).toBeNull();
        });

        it('should return null when user data is invalid', () => {
            mockStorage.getItem.mockReturnValue(JSON.stringify({ invalid: 'data' }));

            const result = authService.getCurrentUser();

            expect(result).toBeNull();
        });
    });

    describe('saveUser', () => {
        it('should save user to storage', () => {
            const mockUser: StoredUser = {
                uid: 'user-123',
                zaloId: 'zalo-123',
                userName: 'Test User'
            };

            authService.saveUser(mockUser);

            expect(mockStorage.setItem).toHaveBeenCalledWith(
                'user',
                JSON.stringify(mockUser)
            );
        });

        it('should throw error if storage fails', () => {
            const error = new Error('Storage error');
            mockStorage.setItem.mockImplementation(() => {
                throw error;
            });

            const mockUser: StoredUser = {
                uid: 'user-123',
                zaloId: 'zalo-123',
                userName: 'Test User'
            };

            expect(() => authService.saveUser(mockUser)).toThrow('Storage error');
        });
    });

    describe('saveZaloToken', () => {
        it('should save token to storage', () => {
            authService.saveZaloToken('test-token-123');

            expect(mockStorage.setItem).toHaveBeenCalledWith('zaloToken', 'test-token-123');
        });
    });

    describe('getZaloToken', () => {
        it('should return token from storage', () => {
            mockStorage.getItem.mockReturnValue('test-token-123');

            const result = authService.getZaloToken();

            expect(result).toBe('test-token-123');
            expect(mockStorage.getItem).toHaveBeenCalledWith('zaloToken');
        });

        it('should return null when no token exists', () => {
            mockStorage.getItem.mockReturnValue(null);

            const result = authService.getZaloToken();

            expect(result).toBeNull();
        });
    });
});
