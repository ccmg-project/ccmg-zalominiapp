import React from 'react';
import { Box } from 'zmp-ui';

interface EmptyStateProps {
    message: string;
    icon?: string;
}

/**
 * Reusable EmptyState component
 * Follows SRP - Single responsibility: display empty state message
 */
const EmptyState: React.FC<EmptyStateProps> = ({ message, icon }) => {
    return (
        <Box className="text-center py-8">
            {icon && <div className="mb-2">{icon}</div>}
            <p className="text-gray-500">{message}</p>
        </Box>
    );
};

export default EmptyState;
