export interface Announcement {
    id: string;
    title: string;
    type: string;
    targetUrl: string;
    priority: number;
    isActive: boolean;
    actionText?: string;
    startDate: Date;
    endDate: Date;
    onActionClick?: () => void;
}