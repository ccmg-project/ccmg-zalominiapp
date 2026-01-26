/**
 * Format Utilities
 * Helper functions for formatting data
 */

/**
 * Format number with thousand separators
 * @param num - Number to format
 * @returns Formatted string (e.g., 1,000,000)
 */
export const formatNumber = (num: number): string => {
    return num.toLocaleString('vi-VN');
};

/**
 * Format currency (VND)
 * @param amount - Amount in VND
 * @returns Formatted string (e.g., 1.000.000đ)
 */
export const formatCurrency = (amount: number): string => {
    return `${amount.toLocaleString('vi-VN')}đ`;
};

/**
 * Format percentage
 * @param value - Decimal value (0-1)
 * @param decimals - Number of decimal places
 * @returns Formatted string (e.g., 85.5%)
 */
export const formatPercentage = (value: number, decimals: number = 1): string => {
    return `${(value * 100).toFixed(decimals)}%`;
};

/**
 * Truncate text with ellipsis
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @returns Truncated string
 */
export const truncateText = (text: string, maxLength: number): string => {
    if (text.length <= maxLength) return text;
    return `${text.substring(0, maxLength)}...`;
};

/**
 * Capitalize first letter
 */
export const capitalize = (text: string): string => {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1);
};

/**
 * Format phone number (Vietnamese)
 * @param phone - Phone number string
 * @returns Formatted phone (e.g., 0123 456 789)
 */
export const formatPhone = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
        return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
    }
    return phone;
};
