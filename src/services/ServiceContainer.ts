import { db } from '@/firebase-config';
import { RepositoryFactory } from '@/repositories/RepositoryFactory';
import { UserService } from './userService';
import { AuthService } from './authService';
import { IZaloAuthProvider } from './providers/IZaloAuthProvider';
import { ZaloSDKAuthProvider } from './providers/ZaloSDKAuthProvider';
import { IStorageService } from './storage/IStorageService';
import { LocalStorageService } from './storage/LocalStorageService';
import { EssayService } from './EssayService';
import { ExamService } from './ExamService';
import { QuestionService } from './QuestionService';
import { AuthApiService } from '@/api/authApiService';

/**
 * Service Container
 * Dependency Injection Container để quản lý tất cả services và dependencies
 * Sử dụng Singleton pattern
 */
class ServiceContainer {
    private static instance: ServiceContainer;

    public readonly userService: UserService;
    public readonly authService: AuthService;
    public readonly zaloAuthProvider: IZaloAuthProvider;
    public readonly storageService: IStorageService;
    public readonly essayService: EssayService;
    public readonly authApiService: AuthApiService;
    public readonly questionService: QuestionService;
    public readonly examService: ExamService;

    private constructor() {
        console.log('🔧 Initializing ServiceContainer...');

        // Initialize providers (low-level dependencies)
        this.storageService = new LocalStorageService();
        this.zaloAuthProvider = new ZaloSDKAuthProvider();

        // Initialize repositories
        const userRepository = RepositoryFactory.createUserRepository({
            type: 'firebase',
            config: db
        });

        // Initialize services (high-level dependencies)
        this.userService = new UserService(userRepository);
        this.authService = new AuthService(this.storageService);
        this.essayService = new EssayService();
        this.questionService = new QuestionService();
        this.examService = new ExamService(this.questionService);
        this.authApiService = new AuthApiService();

        console.log('✅ ServiceContainer initialized successfully');
    }

    /**
     * Get singleton instance của ServiceContainer
     */
    public static getInstance(): ServiceContainer {
        if (!ServiceContainer.instance) {
            ServiceContainer.instance = new ServiceContainer();
        }
        return ServiceContainer.instance;
    }

    /**
     * Reset instance (chỉ dùng cho testing)
     */
    public static resetInstance(): void {
        ServiceContainer.instance = null as any;
    }
}

/**
 * Export singleton instance để sử dụng trong toàn bộ app
 */
export const serviceContainer = ServiceContainer.getInstance();
