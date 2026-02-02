import { getUserInfo, getAccessToken, getPhoneNumber } from 'zmp-sdk/apis';
import { IZaloAuthProvider, ZaloUserInfo, ZaloAuthData } from './IZaloAuthProvider';

/**
 * Concrete implementation của IZaloAuthProvider sử dụng Zalo SDK
 * Wrapper cho zmp-sdk để tuân thủ Dependency Inversion Principle
 */
export class ZaloSDKAuthProvider implements IZaloAuthProvider {
    /**
     * Lấy thông tin user từ Zalo SDK
     */
    async getUserInfo(): Promise<ZaloUserInfo> {
        try {
            const { userInfo } = await getUserInfo({
                autoRequestPermission: true,
                avatarType: 'normal'
            });

            return {
                id: userInfo.id,
                name: userInfo.name,
                avatar: userInfo.avatar,
                followedOA: userInfo.followedOA
            };
        } catch (error) {
            console.error('❌ Error getting Zalo user info:', error);
            throw new Error('Failed to get Zalo user information');
        }
    }

    /**
     * Lấy access token từ Zalo SDK
     */
    async getAccessToken(): Promise<string> {
        try {
            console.log('🔵 Fetching access token from Zalo SDK...');
            const response = await getAccessToken({});

            // Log để debug
            console.log('📦 Raw getAccessToken response:', response);
            console.log('📦 Response type:', typeof response);

            // Zalo SDK có thể trả về object hoặc string
            let token: string;
            if (typeof response === 'string') {
                token = response;
            } else if (response && typeof response === 'object') {
                // Thử các key có thể có
                token = (response as any).accessToken ||
                    (response as any).access_token ||
                    (response as any).token ||
                    '';
            } else {
                token = '';
            }

            if (!token) {
                console.warn('⚠️ Access token is empty from Zalo SDK!');
                console.warn('⚠️ Nguyên nhân có thể:');
                console.warn('   1. Đang chạy trên browser thay vì Zalo App');
                console.warn('   2. Chưa đăng nhập Zalo hoặc session hết hạn');
                console.warn('   3. APP_ID hoặc ZMP_TOKEN không đúng');

                // // DEVELOPMENT MODE: Sử dụng mock token để test
                // if (import.meta.env.DEV) {
                //     console.warn('🔧 DEV MODE: Sử dụng mock token để test');
                //     token = 'MOCK_TOKEN_FOR_DEVELOPMENT_' + Date.now();
                // } else {
                //     throw new Error('Access token is empty');
                // }

                if (!token) {
                    // Nếu chạy trên trình duyệt web thông thường, SDK sẽ luôn trả về rỗng
                    throw new Error('Access token is empty. Please run on Zalo App.');
                }
            }

            console.log('✅ Got access token:', token.substring(0, 20) + '...');
            return token;
        } catch (error) {
            console.error('❌ Error getting Zalo access token:', error);
            throw new Error('Failed to get Zalo access token');
        }
    }

    /**
     * Lấy phone number token từ Zalo SDK
     * Không throw error nếu user từ chối, trả về null
     */
    async getPhoneNumberToken(): Promise<string | null> {
        try {
            // QUAN TRỌNG: Phải gọi authorize trước để xin quyền
            console.log('🔵 Requesting phone permission...');

            const { authorize } = await import('zmp-sdk/apis');
            await authorize({
                scopes: ['scope.userPhonenumber']
            });

            console.log('✅ Phone permission granted, fetching token...');

            const { token } = await getPhoneNumber({});

            if (!token) {
                console.warn('⚠️ Phone token is empty');
                return null;
            }

            console.log('✅ Got phone token successfully');
            return token;
        } catch (error: any) {
            // Kiểm tra nếu user từ chối quyền
            if (error?.code === -202 || error?.message?.includes('User denied')) {
                console.warn('⚠️ User denied phone permission');
                return null;
            }

            console.warn('⚠️ Error getting phone token:', error);
            // Không throw error, app vẫn hoạt động bình thường
            return null;
        }
    }

    /**
     * Lấy tất cả dữ liệu xác thực một lần
     * Gọi song song để tối ưu performance
     */
    async getAllAuthData(): Promise<ZaloAuthData> {
        try {
            console.log('🔵 Fetching all auth data from Zalo...');

            // Gọi song song để tối ưu performance
            const [accessToken, userInfo, phoneToken] = await Promise.all([
                this.getAccessToken(),
                this.getUserInfo(),
                this.getPhoneNumberToken()
            ]);

            console.log('✅ Successfully fetched all auth data');
            console.log('   - Access Token:', accessToken ? '✓' : '✗');
            console.log('   - User Info:', userInfo.name);
            console.log('   - Phone Token:', phoneToken ? '✓' : '✗ (user denied or not requested)');

            return {
                accessToken,
                userInfo,
                phoneToken: phoneToken || undefined
            };
        } catch (error) {
            console.error('❌ Error fetching all auth data:', error);
            throw new Error('Failed to fetch authentication data from Zalo');
        }
    }

}
