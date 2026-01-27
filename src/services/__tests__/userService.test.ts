import { UserService } from '../userService';
import { IUserRepository } from '@/repositories/IUserRepository';
import { UserModel } from '@/types/User';

describe('UserService', () => {
    let userService: UserService;
    let mockRepository: jest.Mocked<IUserRepository>;

    beforeEach(() => {
        // Create mock repository
        mockRepository = {
            getUserByZaloId: jest.fn(),
            getUserById: jest.fn(),
            createUser: jest.fn(),
            updateUser: jest.fn(),
            deleteUser: jest.fn()
        };

        userService = new UserService(mockRepository);
    });

    describe('getUserByZaloId', () => {
        it('should return user when found', async () => {
            const mockUser: UserModel = {
                uid: 'user-123',
                zaloId: 'zalo-123',
                userName: 'Test User',
                email: 'test@example.com',
                phone: '0123456789',
                gender: 'male',
                createdAt: new Date(),
                updatedAt: new Date()
            };

            mockRepository.getUserByZaloId.mockResolvedValue(mockUser);

            const result = await userService.getUserByZaloId('zalo-123');

            expect(result).toEqual(mockUser);
            expect(mockRepository.getUserByZaloId).toHaveBeenCalledWith('zalo-123');
        });

        it('should return null when user not found', async () => {
            mockRepository.getUserByZaloId.mockResolvedValue(null);

            const result = await userService.getUserByZaloId('non-existent');

            expect(result).toBeNull();
            expect(mockRepository.getUserByZaloId).toHaveBeenCalledWith('non-existent');
        });
    });

    describe('getUserById', () => {
        it('should return user when found', async () => {
            const mockUser: UserModel = {
                uid: 'user-123',
                zaloId: 'zalo-123',
                userName: 'Test User',
                email: 'test@example.com',
                phone: '',
                gender: '',
                createdAt: new Date(),
                updatedAt: new Date()
            };

            mockRepository.getUserById.mockResolvedValue(mockUser);

            const result = await userService.getUserById('user-123');

            expect(result).toEqual(mockUser);
            expect(mockRepository.getUserById).toHaveBeenCalledWith('user-123');
        });
    });

    describe('createUserFromZalo', () => {
        it('should create user with Zalo info', async () => {
            const mockCreatedUser: UserModel = {
                uid: 'new-user-123',
                zaloId: 'zalo-456',
                userName: 'New User',
                avatar: 'https://avatar.url',
                email: '',
                phone: '',
                gender: '',
                createdAt: new Date(),
                updatedAt: new Date()
            };

            mockRepository.createUser.mockResolvedValue(mockCreatedUser);

            const result = await userService.createUserFromZalo(
                'zalo-456',
                'New User',
                'https://avatar.url'
            );

            expect(result).toEqual(mockCreatedUser);
            expect(mockRepository.createUser).toHaveBeenCalledWith({
                zaloId: 'zalo-456',
                userName: 'New User',
                avatar: 'https://avatar.url',
                email: '',
                phone: '',
                gender: ''
            });
        });

        it('should handle errors during user creation', async () => {
            const error = new Error('Database error');
            mockRepository.createUser.mockRejectedValue(error);

            await expect(
                userService.createUserFromZalo('zalo-789', 'Error User')
            ).rejects.toThrow('Database error');
        });
    });

    describe('updateUser', () => {
        it('should update user successfully', async () => {
            const mockUpdatedUser: UserModel = {
                uid: 'user-123',
                zaloId: 'zalo-123',
                userName: 'Updated User',
                email: 'updated@example.com',
                phone: '',
                gender: '',
                createdAt: new Date(),
                updatedAt: new Date()
            };

            mockRepository.updateUser.mockResolvedValue(mockUpdatedUser);

            const result = await userService.updateUser('user-123', {
                userName: 'Updated User',
                email: 'updated@example.com'
            });

            expect(result).toEqual(mockUpdatedUser);
            expect(mockRepository.updateUser).toHaveBeenCalledWith('user-123', {
                userName: 'Updated User',
                email: 'updated@example.com'
            });
        });
    });

    describe('deleteUser', () => {
        it('should delete user successfully', async () => {
            mockRepository.deleteUser.mockResolvedValue(true);

            const result = await userService.deleteUser('user-123');

            expect(result).toBe(true);
            expect(mockRepository.deleteUser).toHaveBeenCalledWith('user-123');
        });

        it('should return false when deletion fails', async () => {
            mockRepository.deleteUser.mockResolvedValue(false);

            const result = await userService.deleteUser('user-123');

            expect(result).toBe(false);
        });
    });
});
