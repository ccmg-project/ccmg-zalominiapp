import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Box, Text, Button } from 'zmp-ui';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

/**
 * Error Boundary Component
 * Bắt lỗi trong component tree và hiển thị fallback UI
 */
class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
            hasError: false,
            error: null
        };
    }

    static getDerivedStateFromError(error: Error): State {
        // Update state để render fallback UI
        return {
            hasError: true,
            error
        };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        // Log error để debugging
        console.error('ErrorBoundary caught an error:', error, errorInfo);

        // TODO: Gửi error lên error tracking service (Sentry, Firebase Crashlytics, etc.)
    }

    handleReset = () => {
        this.setState({
            hasError: false,
            error: null
        });
        // Reload trang
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            // Fallback UI
            return (
                <Box className="flex flex-col items-center justify-center h-screen p-6 bg-gray-50">
                    <Box className="text-center">
                        <Text.Title className="text-2xl font-bold text-red-600 mb-4">
                            Oops! Có lỗi xảy ra
                        </Text.Title>
                        <Text className="text-gray-600 mb-6">
                            Ứng dụng gặp sự cố không mong muốn. Vui lòng thử lại.
                        </Text>
                        {this.state.error && (
                            <Box className="bg-red-50 p-4 rounded-lg mb-6">
                                <Text className="text-sm text-red-800 font-mono">
                                    {this.state.error.message}
                                </Text>
                            </Box>
                        )}
                        <Button
                            onClick={this.handleReset}
                            variant="primary"
                        >
                            Tải lại ứng dụng
                        </Button>
                    </Box>
                </Box>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
