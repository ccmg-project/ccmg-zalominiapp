import { IUserRepository } from './IUserRepository';
import { FirebaseUserRepository } from './FirebaseUserRepository';
import { ApiUserRepository } from './ApiUserRepository';

/**
 * Database type configuration
 */
export type DatabaseType = 'firebase' | 'api' | 'mongodb' | 'postgresql';

/**
 * Database configuration interface
 */
export interface DatabaseConfig {
    type: DatabaseType;
    config?: any;
}

/**
 * Repository Factory
 * Factory Pattern để tạo repositories dựa trên configuration
 * Tuân thủ Open/Closed Principle - dễ dàng thêm database mới
 */
export class RepositoryFactory {
    /**
     * Tạo User Repository dựa trên database configuration
     * @param config - Database configuration
     * @returns IUserRepository instance
     */
    static createUserRepository(config: DatabaseConfig): IUserRepository {
        switch (config.type) {
            case 'firebase':
                return new FirebaseUserRepository(config.config);

            case 'api':
            case 'mongodb': // NestJS server uses MongoDB
                return new ApiUserRepository();

            default:
                throw new Error(`Unsupported database type: ${config.type}`);
        }
    }
}
