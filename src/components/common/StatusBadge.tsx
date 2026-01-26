import React from 'react';
import { Box, Text } from 'zmp-ui';
import { designSystem } from '@/constants/designSystem';

export type StatusType = 'learning' | 'completed' | 'not-started';

interface StatusBadgeProps {
    status: StatusType;
    label?: string;
}

const STATUS_CONFIG: Record<StatusType, { bg: string; text: string; defaultLabel: string }> = {
    'learning': {
        bg: designSystem.status.learning.bg,
        text: designSystem.status.learning.text,
        defaultLabel: 'Đang Học'
    },
    'completed': {
        bg: designSystem.status.completed.bg,
        text: designSystem.status.completed.text,
        defaultLabel: 'Đã Học'
    },
    'not-started': {
        bg: designSystem.status.notStarted.bg,
        text: designSystem.status.notStarted.text,
        defaultLabel: 'Chưa Học'
    }
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label }) => {
    const config = STATUS_CONFIG[status];
    const displayLabel = label || config.defaultLabel;

    return (
        <Box
            className="px-4 py-1.5 rounded-full"
            style={{ backgroundColor: config.bg }}
        >
            <Text
                className="font-medium text-[13px]"
                style={{ color: config.text }}
            >
                {displayLabel}
            </Text>
        </Box>
    );
};

export default StatusBadge;
