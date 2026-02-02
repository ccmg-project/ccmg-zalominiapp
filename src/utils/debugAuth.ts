import { serviceContainer } from '@/services/ServiceContainer';

/**
 * Debug Utilities
 * Các hàm tiện ích để debug authentication
 */

/**
 * Log tất cả thông tin xác thực hiện tại
 * Gọi từ console: window.debugAuth.logTokens()
 */
export const logAuthTokens = () => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔍 DEBUG: THÔNG TIN XÁC THỰC HIỆN TẠI');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    const authData = serviceContainer.authService.getAuthData();

    console.log('🔑 Access Token:', authData.accessToken || '(chưa có)');
    console.log('📱 Phone Token:', authData.phoneToken || '(chưa có)');
    console.log('👤 User Info:', authData.user || '(chưa đăng nhập)');

    if (authData.user) {
        console.log('\n📝 Chi tiết User:');
        console.log('   - UID:', authData.user.uid);
        console.log('   - Zalo ID:', authData.user.zaloId);
        console.log('   - Tên:', authData.user.userName);
        console.log('   - Avatar:', authData.user.avatar);
    }

    console.log('\n💾 LocalStorage Keys:');
    console.log('   - user:', localStorage.getItem('user') ? '✓' : '✗');
    console.log('   - zaloToken:', localStorage.getItem('zaloToken') ? '✓' : '✗');
    console.log('   - phoneToken:', localStorage.getItem('phoneToken') ? '✓' : '✗');

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    return authData;
};

/**
 * Clear tất cả dữ liệu xác thực
 * Gọi từ console: window.debugAuth.clearAuth()
 */
export const clearAuth = async () => {
    console.log('🗑️ Clearing all auth data...');
    await serviceContainer.authService.logout();
    console.log('✅ Auth data cleared. Reload page to re-authenticate.');
    return true;
};

/**
 * Lấy access token từ Zalo SDK
 * Gọi từ console: window.debugAuth.getNewToken()
 */
export const getNewAccessToken = async () => {
    try {
        console.log('🔵 Fetching new access token from Zalo...');
        const token = await serviceContainer.zaloAuthProvider.getAccessToken();
        console.log('✅ New Access Token:', token);
        return token;
    } catch (error) {
        console.error('❌ Error getting access token:', error);
        return null;
    }
};

/**
 * Export tất cả debug functions ra window object
 * Để có thể gọi từ console
 */
if (typeof window !== 'undefined') {
    (window as any).debugAuth = {
        logTokens: logAuthTokens,
        clearAuth: clearAuth,
        getNewToken: getNewAccessToken,
        help: () => {
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('🛠️ DEBUG AUTH UTILITIES');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('Các lệnh có sẵn:');
            console.log('');
            console.log('  window.debugAuth.logTokens()');
            console.log('    → Hiển thị tất cả tokens và user info');
            console.log('');
            console.log('  window.debugAuth.clearAuth()');
            console.log('    → Xóa tất cả dữ liệu xác thực');
            console.log('');
            console.log('  window.debugAuth.getNewToken()');
            console.log('    → Lấy access token mới từ Zalo');
            console.log('');
            console.log('  window.debugAuth.help()');
            console.log('    → Hiển thị hướng dẫn này');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        }
    };

    // Auto log khi load
    console.log('💡 Gõ window.debugAuth.help() để xem các lệnh debug');
}
