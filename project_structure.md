# CCMG Zalo Mini App - Cấu Trúc Dự Án

Tài liệu này cung cấp cái nhìn tổng quan chi tiết về cấu trúc file của dự án và các quyết định kiến trúc. Đây là **Nguồn Chân Lý Duy Nhất** để hiểu code được tổ chức như thế nào.

## 📂 Cây Thư Mục

```
ccmg-zalominiapp/
├── .env                    # Biến môi trường (S3 config, API URLs, Zalo Ads)
├── .gitignore              # Git ignore rules
├── package.json            # Dependencies và scripts
├── tailwind.config.js      # Cấu hình TailwindCSS
├── vite.config.mts         # Cấu hình Vite build (Target ES2020)
├── tsconfig.json           # Cấu hình TypeScript (Target ES2020)
├── zmp-cli.json            # Cấu hình Zalo Mini Program CLI
├── app-config.json         # Cấu hình ứng dụng Zalo Mini App
├── index.html              # HTML entry point
├── project_structure.md    # File này (Nguồn chân lý)
│
└── src/                    # Source code
    ├── app.ts              # Entry point của ứng dụng
    │
    ├── api/                # API Layer (Axios Adapters)
    │   ├── client.ts       # Axios instance với interceptors và cache
    │   ├── endpoints.ts    # Định nghĩa các route API
    │   ├── authApiService.ts
    │   └── examApi.ts      # Chứa logic fetch đề thi và lịch sử
    │
    ├── services/           # Logic nghiệp vụ & Services
    │   ├── ServiceContainer.ts # Dependency Injection Container
    │   ├── authService.ts
    │   ├── ImageService.ts # Xử lý capture DOM và upload S3
    │   └── AdService.ts    # Quản lý Zalo Ads SDK
    │
    ├── components/         # React Components
    │   ├── common/         # Reusable UI (PageHeader, TabSwitch...)
    │   ├── layout/         # App Layout, ErrorBoundary
    │   ├── course/         # CourseCard, CourseSection...
    │   └── exams/          # ShareCard, ResultActions...
    │
    ├── pages/              # Application Pages (Routes)
    │   ├── home/           # Trang chủ
    │   ├── exams/          # Luồng thi thử (QuizPage, ResultPage...)
    │   ├── courses/        # Danh sách và chi tiết khóa học
    │   └── auth/           # Luồng xác thực
    │
    ├── hooks/              # Custom React Hooks
    │   ├── useZaloOA.ts    # Tương tác Zalo Official Account
    │   └── useZaloUser.ts  # Quản lý thông tin user Zalo
    │
    ├── types/              # TypeScript Type Definitions
    │   ├── User.ts
    │   ├── Exam.ts
    │   └── models.ts       # Gom nhóm export types
    │
    └── mock/               # Mock Data (Development)
        └── data.ts         # Dữ liệu mẫu cho Banner, Course
```

## 🏗 Tổng Quan Kiến Trúc

### 1. Framework & Build Tools
- **React (v18.3.1)**: Thư viện UI core.
- **Vite (v5.2.13)**: Build tool cho development nhanh và production builds tối ưu.
- **TypeScript**: Ngôn ngữ chính, đảm bảo type safety.
- **Zalo Mini App (ZMP)**: App chạy trong hệ sinh thái Zalo, sử dụng `zmp-ui` và `zmp-sdk`.

### 2. State Management
- **Jotai (v2.12.1)**: Được sử dụng cho quản lý state toàn cục atomic.
- **Lý do**: Đơn giản và nhẹ hơn Redux, hoàn hảo cho việc quản lý các phần state độc lập như thông tin `user`, số lượng `notifications`, hoặc trạng thái `auth` mà không cần boilerplate không cần thiết.

### 3. Styling & Design System
- **TailwindCSS (v3.4.3)**: Utility-first CSS cho layout và spacing.
- **Sass (.scss)**: Được sử dụng cho custom styles phức tạp và global variables.
- **PostCSS**: Xử lý CSS với autoprefixer và preset-env.
- **ZMP UI**: Sử dụng các component UI native của Zalo (`zmp-ui`) khi có thể để đảm bảo trải nghiệm giống native.

### 4. Backend & Storage
- **Custom Backend API**: Hệ thống API dựa trên Express/NestJS cung cấp dữ liệu Đề thi, Lịch sử và Xác thực.
- **AWS S3 & CloudFront**: 
  - **Storage**: Lưu trữ ảnh Share Card, video bài giảng.
  - **CDN**: Sử dụng CloudFront để tăng tốc độ tải tài nguyên và vượt rào cản cache của Zalo.
- **Zalo Advertising SDK**: Tích hợp quảng cáo Rewarded Video/Interstitial để tối ưu doanh thu.

### 5. Authentication Flow
1. **Zalo Auth**: Sử dụng Zalo SDK lấy `accessToken`.
2. **Backend Sync**: Gửi Token lên Backend để lấy thông tin `user` và `backendToken`.
3. **Session Management**: Quản lý phiên qua `storage.ts` và `authService.ts`.
4. **Ad-Gate**: (Optional) Yêu cầu xem quảng cáo để mở khóa các tính năng premium.

### 6. Data Models
Dự án sử dụng các models chính sau (định nghĩa trong `src/types/`):

- **User**: Thông tin người dùng, profile, settings
- **Course**: Khóa học với topics và nội dung
- **Topic**: Chủ đề trong khóa học
- **Exam**: Đề thi với câu hỏi và đáp án
- **ExamHistory**: Lịch sử làm bài thi của user
- **FlashcardSet**: Bộ flashcard
- **FlashcardCard**: Thẻ flashcard đơn lẻ
- **FlashcardProgress**: Tiến độ học flashcard của user
- **DictionaryTerm**: Từ vựng trong từ điển

### 7. Component Organization
- **Layout Components**: Components định nghĩa cấu trúc trang (`layout.tsx`)
- **Reusable Components**: Components có thể tái sử dụng (`logo.tsx`, `clock.tsx`)
- **Page Components**: Components đại diện cho các trang/routes (`pages/`)
- **Domain-Specific**: Components chứa business logic cụ thể cho từng feature

### 8. Environment Configuration
Các biến môi trường được quản lý trong `.env`:
- `VITE_API_BASE_URL`: Base URL của Backend API.
- `VITE_AWS_S3_CDN_URL`: Domain CloudFront cho CDN.
- `VITE_AWS_S3_BUCKET`: Tên bucket S3 lưu trữ ảnh/video.
- `VITE_ZALO_AD_UNIT_ID`: Mã vùng quảng cáo Zalo Ads.
- `VITE_ZALO_OA_ID`: ID của Zalo Official Account.

### 9. Code Conventions (Quy Tắc Cho AI)

#### Naming Conventions
- **Components**: `PascalCase` (ví dụ: `LoginPage.tsx`, `UserCard.tsx`)
- **Functions/Variables**: `camelCase` (ví dụ: `fetchUserData`, `isLoggedIn`)
- **Constants**: `UPPER_SNAKE_CASE` (ví dụ: `MAX_RETRY_COUNT`, `API_TIMEOUT`)
- **Types/Interfaces**: `PascalCase` (ví dụ: `User`, `CourseData`)
- **Files**: 
  - Components: `PascalCase.tsx`
  - Utils/Services: `camelCase.ts`
  - Types: `PascalCase.ts`

#### Import Organization
Nhóm imports theo thứ tự:
1. External libraries (React, Firebase, Zalo SDK, etc.)
2. Internal components
3. Hooks và State management
4. Utils, Types, và Constants
5. Styles

```typescript
// External libraries
import React, { useState, useEffect } from 'react';
import { Page, Button } from 'zmp-ui';
import { getAuth } from 'firebase/auth';

// Internal components
import Layout from '@/components/layout';
import UserCard from '@/components/UserCard';

// Hooks & State
import { useAtom } from 'jotai';
import { userAtom } from '@/state/userState';

// Utils & Types
import { User } from '@/types/User';
import { formatDate } from '@/utils/dateUtils';

// Styles
import '@/css/app.scss';
```

#### Export Conventions
- **Named Exports**: Sử dụng cho components, functions, constants
- **Default Export**: Chỉ sử dụng cho Pages (để hỗ trợ lazy loading)

#### Comments & Documentation
- **Language**: Tất cả comments và documentation phải viết bằng **Tiếng Việt**
- **JSDoc**: Sử dụng cho functions phức tạp
- **Inline Comments**: Giải thích logic phức tạp hoặc workarounds

```typescript
/**
 * Lấy danh sách khóa học của user từ Firebase
 * @param userId - ID của user
 * @returns Promise chứa array của Course objects
 */
async function getUserCourses(userId: string): Promise<Course[]> {
  // Implementation
}
```

### 10. File Structure Best Practices

#### Component Files
Mỗi component file nên chứa:
1. Imports
2. Type definitions (nếu cần)
3. Component definition
4. Styled components hoặc CSS modules (nếu có)
5. Export

#### Type Files
- Mỗi domain model nên có file riêng trong `src/types/`
- Shared types có thể gộp vào `models.ts`
- Luôn export types/interfaces với named exports

#### Mock Data
- Mock data chỉ dùng cho development/testing
- Không được commit sensitive data
- Nên có cấu trúc giống với real data từ Firebase

### 11. Zalo Mini App Specific

#### ZMP SDK Usage
- Sử dụng `zmp-sdk` để tương tác với Zalo platform
- Các API chính: `getAccessToken`, `getUserInfo`, `getSetting`
- Luôn handle errors khi gọi Zalo APIs

#### ZMP UI Components
- Ưu tiên sử dụng ZMP UI components để có native look & feel
- Chỉ custom khi ZMP UI không đáp ứng được requirements
- Components chính: `Page`, `Button`, `Input`, `List`, `Sheet`, `BottomNavigation`

#### App Configuration
- `app-config.json`: Chứa metadata của Zalo Mini App
- `zmp-cli.json`: Cấu hình cho Zalo CLI tools

### 12. Development Workflow

#### Local Development
```bash
# Install dependencies
npm install

# Start dev server
npm start
# hoặc
zmp start

# Mở localhost:3000 trong browser
```

#### Deployment
```bash
# Login vào Zalo
npm run login
# hoặc
zmp login

# Deploy lên Zalo
npm run deploy
# hoặc
zmp deploy
```

### 13. Testing Strategy
- **Manual Testing**: Test trên Zalo app bằng QR code
- **Browser Testing**: Test trên localhost:3000
- **Mock Data**: Sử dụng `src/mock/data.ts` cho testing

### 14. Performance Considerations
- **Code Splitting**: Sử dụng dynamic imports cho pages
- **Lazy Loading**: Load components khi cần thiết
- **Image Optimization**: Optimize images trước khi deploy
- **Bundle Size**: Giữ bundle size nhỏ để load nhanh trên mobile

### 15. Security Best Practices
- **Environment Variables**: Không commit `.env` file
- **Firebase Rules**: Cấu hình Firestore security rules đúng cách
- **Input Validation**: Validate tất cả user inputs
- **XSS Prevention**: Sanitize user-generated content

## 📝 Notes

### Current State
- Dự án đã gỡ bỏ hoàn toàn Firebase.
- Di chuyển lưu trữ sang AWS S3 + CloudFront CDN.
- Tích hợp Zalo Ads SDK cho tính năng Rewarded Video.
- Luồng thi thử và lịch sử đã kết nối với Backend API thật.

### Future Enhancements
- Tối ưu hóa caching API nâng cao.
- Thêm tính năng luyện tập offline cho Flashcards.
- Hoàn thiện hệ thống thông báo đẩy (Push Notifications) qua Zalo OA.

---

**Lưu ý**: Document này nên được cập nhật khi có thay đổi lớn về cấu trúc dự án.
