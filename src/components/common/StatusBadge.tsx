import React from 'react';
import { Box, Text } from 'zmp-ui';
import { designSystem } from '@/constants/designSystem';

// Đảm bảo Type khớp với logic mapping bên dưới
export type StatusType = 'learning' | 'completed' | 'not-started';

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

const StatusBadge: React.FC<{ status?: any; label?: string }> = ({ status, label }) => {
    // CHUẨN NHẤT: Kiểm tra dữ liệu và mapping an toàn
    // Nếu Firestore trả về 'not_started' (gạch dưới) thì chuyển về 'not-started' (gạch ngang)
    const normalizedStatus = status === 'not_started' ? 'not-started' : status;

    // Lấy config, nếu không tồn tại (undefined) thì mặc định lấy 'not-started' để không bị crash
    const config = STATUS_CONFIG[normalizedStatus as StatusType] || STATUS_CONFIG['not-started'];
    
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