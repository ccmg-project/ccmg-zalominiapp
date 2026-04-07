import { AppError, isAppError } from '@/types/ErrorTypes';

/**
 * Error Handler Utility
 * Centralized error handling và logging
 */

/**
 * Log error to console (có thể mở rộng để gửi đến error tracking service)
 */
export function logError(error: Error | AppError, context?: string): void {
    const timestamp = new Date().toISOString();
    const contextStr = context ? `[${context}]` : '';

    if (isAppError(error)) {
        console.error(
            `${timestamp} ${contextStr} ${error.name}:`,
            error.message,
            '\nCode:', error.code,
            '\nStatus:', error.statusCode,
            error.details ? '\nDetails:' : '',
            error.details || ''
        );
    } else {
        console.error(
            `${timestamp} ${contextStr} ${error.name}:`,
            error.message,
            '\nStack:', error.stack
        );
    }

    // TODO: RiSendPlaneLine to error tracking service (Sentry, etc.)
    // if (process.env.NODE_ENV === 'production') {
    //     sendToErrorTracking(error, context);
    // }
}

/**
 * Format error message cho user-friendly display
 */
export function formatErrorMessage(error: Error | AppError): string {
    if (isAppError(error)) {
        // Custom error messages cho từng loại error
        switch (error.code) {
            case 'NETWORK_ERROR':
                return 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.';
            case 'AUTH_ERROR':
                return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
            case 'VALIDATION_ERROR':
                return error.message || 'Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.';
            case 'NOT_FOUND':
                return error.message || 'Không tìm thấy dữ liệu.';
            case 'DATABASE_ERROR':
                return 'Có lỗi xảy ra khi truy cập dữ liệu. Vui lòng thử lại.';
            default:
                return error.message || 'Có lỗi xảy ra. Vui lòng thử lại sau.';
        }
    }

    // Generic error
    return 'Có lỗi xảy ra. Vui lòng thử lại sau.';
}

/**
 * Wrapper cho async operations với error handling
 * @param fn - Async function to execute
 * @param context - Context string for logging
 * @returns Result hoặc throw error
 */
export async function handleAsyncError<T>(
    fn: () => Promise<T>,
    context?: string
): Promise<T> {
    try {
        return await fn();
    } catch (error) {
        logError(error as Error, context);
        throw error;
    }
}

/**
 * Safe async wrapper - không throw error, return null nếu fail
 */
export async function safeAsync<T>(
    fn: () => Promise<T>,
    context?: string
): Promise<T | null> {
    try {
        return await fn();
    } catch (error) {
        logError(error as Error, context);
        return null;
    }
}

/**
 * Retry logic cho async operations
 */
export async function retryAsync<T>(
    fn: () => Promise<T>,
    options: {
        maxRetries?: number;
        delay?: number;
        context?: string;
    } = {}
): Promise<T> {
    const { maxRetries = 3, delay = 1000, context } = options;
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error as Error;
            logError(lastError, `${context} (Attempt ${attempt}/${maxRetries})`);

            if (attempt < maxRetries) {
                await new Promise(resolve => setTimeout(resolve, delay * attempt));
            }
        }
    }

    throw lastError!;
}
