/**
 * Standardized Error Types
 * Định nghĩa các error types chuẩn cho toàn bộ application
 */

/**
 * Base Application Error
 */
export class AppError extends Error {
    constructor(
        message: string,
        public code: string,
        public statusCode: number = 500,
        public details?: any
    ) {
        super(message);
        this.name = 'AppError';
        Object.setPrototypeOf(this, AppError.prototype);
    }

    toJSON() {
        return {
            name: this.name,
            message: this.message,
            code: this.code,
            statusCode: this.statusCode,
            details: this.details
        };
    }
}

/**
 * Network/API Error
 */
export class NetworkError extends AppError {
    constructor(message: string, details?: any) {
        super(message, 'NETWORK_ERROR', 503, details);
        this.name = 'NetworkError';
        Object.setPrototypeOf(this, NetworkError.prototype);
    }
}

/**
 * Validation Error
 */
export class ValidationError extends AppError {
    constructor(message: string, public fields?: Record<string, string>) {
        super(message, 'VALIDATION_ERROR', 400, fields);
        this.name = 'ValidationError';
        Object.setPrototypeOf(this, ValidationError.prototype);
    }
}

/**
 * Authentication Error
 */
export class AuthError extends AppError {
    constructor(message: string, details?: any) {
        super(message, 'AUTH_ERROR', 401, details);
        this.name = 'AuthError';
        Object.setPrototypeOf(this, AuthError.prototype);
    }
}

/**
 * Database Error
 */
export class DatabaseError extends AppError {
    constructor(message: string, details?: any) {
        super(message, 'DATABASE_ERROR', 500, details);
        this.name = 'DatabaseError';
        Object.setPrototypeOf(this, DatabaseError.prototype);
    }
}

/**
 * Not Found Error
 */
export class NotFoundError extends AppError {
    constructor(resource: string, id?: string) {
        const message = id
            ? `${resource} with ID ${id} not found`
            : `${resource} not found`;
        super(message, 'NOT_FOUND', 404);
        this.name = 'NotFoundError';
        Object.setPrototypeOf(this, NotFoundError.prototype);
    }
}

/**
 * Type guards
 */
export function isAppError(error: any): error is AppError {
    return error instanceof AppError;
}

export function isNetworkError(error: any): error is NetworkError {
    return error instanceof NetworkError;
}

export function isValidationError(error: any): error is ValidationError {
    return error instanceof ValidationError;
}

export function isAuthError(error: any): error is AuthError {
    return error instanceof AuthError;
}
