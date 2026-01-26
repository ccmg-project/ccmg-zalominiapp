import { getUserInfo, getAccessToken } from 'zmp-sdk/apis';
import { IZaloAuthProvider, ZaloUserInfo } from './IZaloAuthProvider';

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
            const token = await getAccessToken({});
            return token as unknown as string;
        } catch (error) {
            console.error('❌ Error getting Zalo access token:', error);
            throw new Error('Failed to get Zalo access token');
        }
    }

}
