/**
 * Date Utilities
 * Helper functions for date formatting and manipulation
 */

/**
 * Format date to Vietnamese format
 * @param date - Date object or timestamp
 * @returns Formatted string (dd/mm/yyyy)
 */
export const formatDate = (date: Date | number | string): string => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
};

/**
 * Format date with time
 * @param date - Date object or timestamp
 * @returns Formatted string (dd/mm/yyyy HH:mm)
 */
export const formatDateTime = (date: Date | number | string): string => {
    const d = new Date(date);
    const dateStr = formatDate(d);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${dateStr} ${hours}:${minutes}`;
};

/**
 * Get relative time (e.g., "2 giờ trước")
 * @param date - Date object or timestamp
 * @returns Relative time string
 */
export const getRelativeTime = (date: Date | number | string): string => {
    const now = new Date();
    const past = new Date(date);
    const diffMs = now.getTime() - past.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSecs < 60) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays < 7) return `${diffDays} ngày trước`;
    return formatDate(past);
};

/**
 * Check if date is today
 */
export const isToday = (date: Date | number | string): boolean => {
    const d = new Date(date);
    const today = new Date();
    return d.getDate() === today.getDate() &&
        d.getMonth() === today.getMonth() &&
        d.getFullYear() === today.getFullYear();
};
