# Backend API Integration Guide

## Endpoint Cần Implement

Backend NestJS của bạn cần có endpoint sau:

### POST `/api/auth/zalo-login`

**Request Body:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "phoneToken": "abc123xyz...",
  "userInfo": {
    "zaloId": "1234567890",
    "name": "Nguyễn Văn A",
    "avatar": "https://..."
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "uid": "firebase-uid-123",
      "zaloId": "1234567890",
      "userName": "Nguyễn Văn A",
      "phoneNumber": "0901234567",
      "avatar": "https://...",
      "email": "user@example.com"
    },
    "backendToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Login successful"
}
```

## NestJS Controller Example

```typescript
// auth.controller.ts
import { Controller, Post, Body } from '@nestjs/common';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('zalo-login')
  async zaloLogin(@Body() loginDto: ZaloLoginDto) {
    // 1. Verify accessToken với Zalo API
    const zaloUser = await this.verifyZaloToken(loginDto.accessToken);
    
    // 2. Decode phoneToken để lấy số điện thoại (nếu có)
    let phoneNumber = null;
    if (loginDto.phoneToken) {
      phoneNumber = await this.decodePhoneToken(loginDto.phoneToken);
    }
    
    // 3. Tạo hoặc cập nhật user trong database
    const user = await this.authService.findOrCreateUser({
      zaloId: loginDto.userInfo.zaloId,
      userName: loginDto.userInfo.name,
      avatar: loginDto.userInfo.avatar,
      phoneNumber
    });
    
    // 4. Tạo JWT token cho backend
    const backendToken = await this.authService.generateJWT(user);
    
    return {
      success: true,
      data: {
        user,
        backendToken
      },
      message: 'Login successful'
    };
  }
}
```

## Verify Zalo Access Token

```typescript
async verifyZaloToken(accessToken: string) {
  const response = await fetch('https://graph.zalo.me/v2.0/me?fields=id,name,picture', {
    headers: {
      'access_token': accessToken
    }
  });
  
  if (!response.ok) {
    throw new UnauthorizedException('Invalid Zalo access token');
  }
  
  return await response.json();
}
```

## Decode Phone Token

```typescript
async decodePhoneToken(phoneToken: string) {
  // Gọi Zalo API để decode phone token
  const response = await fetch('https://graph.zalo.me/v2.0/me/phone', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'access_token': YOUR_APP_ACCESS_TOKEN
    },
    body: JSON.stringify({
      code: phoneToken,
      secret_key: YOUR_APP_SECRET_KEY
    })
  });
  
  const data = await response.json();
  return data.number; // Số điện thoại
}
```

## Test Backend

Khi frontend gửi request, bạn sẽ thấy trong console:

```
🔵 Đang gửi tokens về backend localhost:8001...
✅ Backend response thành công!
   - User UID: firebase-uid-123
   - User Name: Nguyễn Văn A
   - Phone Number: 0901234567
   - Backend Token: eyJhbGci...
✅ Đã lưu thông tin user vào localStorage
```

Nếu backend chưa chạy:

```
❌ Lỗi khi gửi về backend: Failed to fetch
⚠️ Kiểm tra xem backend có đang chạy tại localhost:8001 không
⚠️ App vẫn hoạt động với dữ liệu local
```

## CORS Configuration

Nhớ enable CORS trong NestJS:

```typescript
// main.ts
app.enableCors({
  origin: '*', // Hoặc specific origin
  credentials: true
});
```
