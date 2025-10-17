# Swagger Authentication API Guide

## Tổng quan

API này đã được cập nhật với đầy đủ thông tin Swagger cho phần authentication. Tất cả các endpoint đều có mô tả chi tiết, response schemas và examples.

## Cách truy cập Swagger UI

1. Khởi động server:
   ```bash
   npm run start:dev
   ```

2. Truy cập Swagger UI tại: `http://localhost:3000/api`

## Các endpoint Authentication

### 1. Google OAuth
- **GET /auth/google**: Khởi tạo OAuth flow với Google
- **GET /auth/google/callback**: Xử lý callback từ Google

### 2. Facebook OAuth  
- **GET /auth/facebook**: Khởi tạo OAuth flow với Facebook
- **GET /auth/facebook/callback**: Xử lý callback từ Facebook

### 3. Token Management
- **POST /auth/refresh**: Làm mới access token
- **POST /auth/logout**: Đăng xuất user
- **GET /auth/profile**: Lấy thông tin profile user

## Cải tiến đã thực hiện

### 1. Auth Controller (`src/auth/auth.controller.ts`)
- ✅ Thêm `@ApiOperation` với mô tả chi tiết cho tất cả endpoints
- ✅ Thêm `@ApiResponse` với status codes và descriptions
- ✅ Thêm `@ApiBearerAuth` cho các protected endpoints
- ✅ Cải thiện response schemas cho profile endpoint

### 2. DTOs (`src/auth/dto/`)
- ✅ Thêm `@ApiProperty` cho tất cả properties trong DTOs
- ✅ Thêm examples và descriptions chi tiết
- ✅ Cải thiện type definitions

### 3. Swagger Configuration (`src/main.ts`)
- ✅ Thêm mô tả chi tiết về OAuth flow
- ✅ Thêm hướng dẫn sử dụng tokens
- ✅ Thêm danh sách environment variables cần thiết

## Response Schemas

### AuthResponseDto
```typescript
{
  accessToken: string;    // JWT access token
  refreshToken: string;   // JWT refresh token  
  user: {
    id: string;           // User ID
    name: string;         // User full name
    email: string;        // User email
    avatar?: string;      // User avatar URL
    provider: string;     // OAuth provider (google/facebook)
  }
}
```

### UserProfileDto
```typescript
{
  id: string;             // User ID
  name: string;           // User full name
  email: string;          // User email
  avatar?: string;        // User avatar URL
  provider: string;       // OAuth provider
}
```

### SuccessResponseDto
```typescript
{
  success: boolean;       // Operation success status
  message?: string;       // Optional message
  data?: any;            // Response data
}
```

## Testing với Swagger UI

1. **Test OAuth Flow**:
   - Click vào `GET /auth/google` hoặc `GET /auth/facebook`
   - Click "Try it out" và "Execute"
   - Browser sẽ redirect đến OAuth provider

2. **Test Token Refresh**:
   - Sử dụng refresh token từ OAuth flow
   - Gọi `POST /auth/refresh` với refresh token
   - Nhận access token mới

3. **Test Protected Endpoints**:
   - Click "Authorize" button ở top của Swagger UI
   - Nhập access token: `Bearer <your_access_token>`
   - Test các protected endpoints như `/auth/profile` và `/auth/logout`

## Lưu ý

- Tất cả OAuth endpoints sẽ redirect, không trả về JSON response
- Cần cấu hình đúng environment variables cho OAuth providers
- Access token có thời hạn ngắn, cần refresh thường xuyên
- Refresh token có thời hạn 7 ngày
