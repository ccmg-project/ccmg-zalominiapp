# Hướng Dẫn Xem Token Trong Console

## 🎯 Mục Đích

Tài liệu này hướng dẫn cách xem và debug các token xác thực trong Zalo Mini App.

## 📋 Các Cách Xem Token

### 1️⃣ Tự Động Log Khi Đăng Nhập

Khi user đăng nhập thành công, tất cả tokens sẽ tự động được log ra console:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 THÔNG TIN XÁC THỰC:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔑 Access Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
📱 Phone Token: abc123xyz...
🎫 Backend Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
👤 User Info: { uid: "...", zaloId: "...", ... }
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### 2️⃣ Sử dụng Debug Utilities

Mở **Console** trong DevTools và sử dụng các lệnh sau:

#### Xem tất cả tokens hiện tại:
```javascript
window.debugAuth.logTokens()
```

**Output:**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔍 DEBUG: THÔNG TIN XÁC THỰC HIỆN TẠI
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔑 Access Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
📱 Phone Token: abc123xyz...
👤 User Info: { uid: "...", zaloId: "...", userName: "..." }

📝 Chi tiết User:
   - UID: firebase-uid-123
   - Zalo ID: 1234567890
   - Tên: Nguyễn Văn A
   - Avatar: https://...

💾 LocalStorage Keys:
   - user: ✓
   - zaloToken: ✓
   - phoneToken: ✓
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

#### Lấy access token mới từ Zalo:
```javascript
window.debugAuth.getNewToken()
```

#### Xóa tất cả dữ liệu xác thực:
```javascript
window.debugAuth.clearAuth()
```

#### Xem hướng dẫn:
```javascript
window.debugAuth.help()
```

### 3️⃣ Kiểm Tra LocalStorage Trực Tiếp

Trong Console, gõ:

```javascript
// Xem access token
localStorage.getItem('zaloToken')

// Xem phone token
localStorage.getItem('phoneToken')

// Xem user info
JSON.parse(localStorage.getItem('user'))
```

## 🔧 Các Trường Hợp Sử Dụng

### Debug Backend Integration

Khi test với backend, copy access token và phone token:

```javascript
const tokens = window.debugAuth.logTokens()
console.log('Access Token:', tokens.accessToken)
console.log('Phone Token:', tokens.phoneToken)
```

### Test Lại Luồng Đăng Nhập

```javascript
// 1. Xóa auth data
await window.debugAuth.clearAuth()

// 2. Reload page
window.location.reload()
```

### Kiểm Tra Token Expiry

```javascript
// Lấy token mới
const newToken = await window.debugAuth.getNewToken()

// So sánh với token cũ
const oldToken = localStorage.getItem('zaloToken')
console.log('Token changed:', newToken !== oldToken)
```

## 📱 Trên Zalo App

Để xem console log trên Zalo App:

1. Mở **Zalo Developer Tools**
2. Chọn tab **Console**
3. Tokens sẽ tự động hiển thị khi đăng nhập
4. Hoặc gõ `window.debugAuth.logTokens()` để xem

## ⚠️ Lưu Ý Bảo Mật

> [!WARNING]
> **KHÔNG BAO GIỜ** chia sẻ access token hoặc phone token với người khác!
> 
> Tokens này có thể được sử dụng để:
> - Truy cập tài khoản Zalo của bạn
> - Lấy thông tin cá nhân
> - Thực hiện hành động thay mặt bạn

> [!CAUTION]
> Chỉ sử dụng debug utilities trong môi trường **development**.
> 
> Trong production, nên disable hoặc remove file `debugAuth.ts`.

## 🎓 Tips

1. **Copy Token Nhanh**: Click vào token trong console, nó sẽ tự động được copy
2. **Format JSON**: Sử dụng `JSON.stringify(obj, null, 2)` để format đẹp hơn
3. **Monitor Changes**: Sử dụng `window.addEventListener('storage', ...)` để theo dõi thay đổi

## 📚 Tài Liệu Liên Quan

- [Implementation Plan](file:///C:/Users/dangt/.gemini/antigravity/brain/7d8aea5c-f7d6-4b3f-9c87-4c38afec3114/implementation_plan.md)
- [Walkthrough](file:///C:/Users/dangt/.gemini/antigravity/brain/7d8aea5c-f7d6-4b3f-9c87-4c38afec3114/walkthrough.md)
- [useCompleteAuth.ts](file:///c:/Users/dangt/ccmg-zalominiapp/src/hooks/useCompleteAuth.ts)
- [debugAuth.ts](file:///c:/Users/dangt/ccmg-zalominiapp/src/utils/debugAuth.ts)
