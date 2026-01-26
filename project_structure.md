# CCMG Zalo Mini App - Cấu Trúc Dự Án

Tài liệu này cung cấp cái nhìn tổng quan chi tiết về cấu trúc file của dự án và các quyết định kiến trúc. Đây là **Nguồn Chân Lý Duy Nhất** để hiểu code được tổ chức như thế nào.

## 📂 Cây Thư Mục

```
ccmg-zalominiapp/
├── .env                    # Biến môi trường (Firebase config, API URLs)
├── .gitignore              # Git ignore rules
├── package.json            # Dependencies và scripts
├── tailwind.config.js      # Cấu hình TailwindCSS
├── vite.config.mts         # Cấu hình Vite build
├── tsconfig.json           # Cấu hình TypeScript
├── postcss.config.js       # Cấu hình PostCSS
├── zmp-cli.json            # Cấu hình Zalo Mini Program CLI
├── app-config.json         # Cấu hình ứng dụng Zalo Mini App
├── index.html              # HTML entry point
├── README.md               # Hướng dẫn development và deployment
├── project_structure.md    # File này
│
├── www/                    # Build output directory (generated)
│   └── ...
│
└── src/                    # Source code
    ├── app.ts              # Entry point của ứng dụng
    ├── firebase-config.ts  # Cấu hình và khởi tạo Firebase
    │
    ├── components/         # React Components
    │   ├── layout.tsx      # Layout chính của app
    │   ├── logo.tsx        # Logo component
    │   └── clock.tsx       # Clock component
    │
    ├── pages/              # Application Pages (Routes)
    │   ├── index.tsx       # Trang chủ / Landing page
    │   └── auth/           # Authentication Flow Pages
    │       ├── Login.tsx   # Trang đăng nhập
    │       └── Register.tsx # Trang đăng ký
    │
    ├── types/              # TypeScript Type Definitions
    │   ├── User.ts         # User model
    │   ├── Course.ts       # Course model
    │   ├── Topic.ts        # Topic model
    │   ├── Exam.ts         # Exam model
    │   ├── ExamHistory.ts  # Exam history model
    │   ├── FlashcardSet.ts # Flashcard set model
    │   ├── FlashcardCard.ts # Flashcard card model
    │   ├── FlashcardProgress.ts # Flashcard progress tracking
    │   ├── DictionaryTerm.ts # Dictionary term model
    │   ├── models.ts       # Shared/common models
    │   ├── userType.ts     # User type definitions
    │   └── zmp-ui-snackbar.d.ts # Type definitions cho ZMP UI Snackbar
    │
    ├── mock/               # Mock Data (Development)
    │   └── data.ts         # Mock data cho testing/development
    │
    ├── css/                # Global Styles
    │   ├── app.scss        # Main Sass file
    │   └── tailwind.scss   # Tailwind directives
    │
    └── static/             # Static Assets
        └── bg.svg          # Background SVG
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

### 4. Backend Integration
- **Firebase (v12.7.0)**: 
  - **Authentication**: Quản lý đăng nhập/đăng ký người dùng
  - **Firestore**: Database cho courses, exams, flashcards, dictionary
  - **Storage**: Lưu trữ media files (nếu cần)
  - **Analytics**: Theo dõi user behavior

### 5. Authentication Flow
1. **Welcome/Landing Page**: Kiểm tra trạng thái đăng nhập
2. **Zalo SDK Integration**: Sử dụng Zalo SDK để lấy thông tin user từ Zalo
3. **Firebase Auth**: Xác thực người dùng qua Firebase Authentication
4. **Session Management**: Quản lý phiên đăng nhập và refresh tokens
5. **Protected Routes**: Các trang yêu cầu authentication sẽ redirect về Login nếu chưa đăng nhập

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
Các biến môi trường được quản lý trong `.env` (không commit lên Git):
- `VITE_FIREBASE_API_KEY`: Firebase API key
- `VITE_FIREBASE_AUTH_DOMAIN`: Firebase auth domain
- `VITE_FIREBASE_DATABASE_URL`: Firebase database URL
- `VITE_FIREBASE_PROJECT_ID`: Firebase project ID
- `VITE_FIREBASE_STORAGE_BUCKET`: Firebase storage bucket
- `VITE_FIREBASE_MESSAGING_SENDER_ID`: Firebase messaging sender ID
- `VITE_FIREBASE_APP_ID`: Firebase app ID
- `VITE_FIREBASE_MEASUREMENT_ID`: Firebase measurement ID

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
- Dự án đang trong giai đoạn development
- Authentication flow đã được implement với Login và Register pages
- Firebase integration đã được setup
- Mock data có sẵn cho testing

### Future Enhancements
- Implement các trang chính: Courses, Exams, Flashcards, Dictionary
- Thêm state management với Jotai atoms
- Implement offline support
- Thêm push notifications
- Performance optimization

### Known Issues
- Cần verify Firebase connection trong production
- Cần implement error boundaries
- Cần thêm loading states cho async operations

---

**Lưu ý**: Document này nên được cập nhật khi có thay đổi lớn về cấu trúc dự án.
