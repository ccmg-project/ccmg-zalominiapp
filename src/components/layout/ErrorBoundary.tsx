import { Component, ErrorInfo, ReactNode } from 'react';
import { Box, Button, Text } from 'zmp-ui';
import { logError, formatErrorMessage } from '@/utils/errorHandler';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
    onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

/**
 * Global Error Boundary Component
 * Catches JavaScript errors anywhere in the child component tree
 */
export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
            hasError: false,
            error: null
        };
    }

    static getDerivedStateFromError(error: Error): State {
        return {
            hasError: true,
            error
        };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
        // Log error
        logError(error, 'ErrorBoundary');
        console.error('Error Info:', errorInfo.componentStack);

        // Call custom error handler if provided
        this.props.onError?.(error, errorInfo);
    }

    handleReset = (): void => {
        this.setState({
            hasError: false,
            error: null
        });
    };

    render(): ReactNode {
        if (this.state.hasError) {
            // Custom fallback UI
            if (this.props.fallback) {
                return this.props.fallback;
            }

            // Default fallback UI
            return (
                <Box className="flex flex-col items-center justify-center min-h-screen p-6 bg-gray-50">
                    <Box className="text-center max-w-md">
                        {/* Error Icon */}
                        <Box className="mb-6">
                            <svg
                                className="w-20 h-20 mx-auto text-red-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                />
                            </svg>
                        </Box>

                        {/* Error Title */}
                        <Text size="xLarge" bold className="mb-3 text-gray-900">
                            Oops! Có lỗi xảy ra
                        </Text>

                        {/* Error Message */}
                        <Text className="mb-6 text-gray-600">
                            {this.state.error
                                ? formatErrorMessage(this.state.error)
                                : 'Ứng dụng gặp sự cố không mong muốn. Vui lòng thử lại.'}
                        </Text>

                        {/* Error Details (Development only) */}
                        {import.meta.env.DEV && this.state.error && (
                            <Box className="mb-6 p-4 bg-red-50 rounded-lg text-left">
                                <Text size="small" className="font-mono text-red-800 break-all">
                                    {this.state.error.message}
                                </Text>
                                {this.state.error.stack && (
                                    <Text size="xSmall" className="font-mono text-red-600 mt-2 break-all">
                                        {this.state.error.stack.split('\n').slice(0, 3).join('\n')}
                                    </Text>
                                )}
                            </Box>
                        )}

                        {/* Action Buttons */}
                        <Box className="flex flex-col gap-3">
                            <Button
                                variant="primary"
                                fullWidth
                                onClick={this.handleReset}
                            >
                                Thử lại
                            </Button>
                            <Button
                                variant="secondary"
                                fullWidth
                                onClick={() => window.location.href = '/'}
                            >
                                Về trang chủ
                            </Button>
                        </Box>
                    </Box>
                </Box>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
