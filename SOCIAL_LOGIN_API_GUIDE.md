# Social Login API Guide

## Tổng quan

API này cung cấp một endpoint đơn giản để xử lý đăng nhập social từ frontend. Frontend sẽ sử dụng SDK của Google/Facebook để lấy thông tin người dùng và gửi lên server để xác thực.

## Endpoint

### POST /auth/social-login

Đăng nhập bằng thông tin từ social provider (Google/Facebook).

#### Request Body

```json
{
  "provider": "google", // hoặc "facebook"
  "providerId": "1234567890",
  "email": "user@example.com",
  "name": "John Doe",
  "avatar": "https://example.com/avatar.jpg", // optional
  "accessToken": "ya29.a0AfH6SMC..." // token từ OAuth provider
}
```

#### Response

**Thành công (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "user@example.com",
    "avatar": "https://example.com/avatar.jpg",
    "provider": "google"
  }
}
```

**Lỗi (400):**
```json
{
  "statusCode": 400,
  "message": "Missing required fields",
  "error": "Bad Request"
}
```

**Lỗi (403):**
```json
{
  "statusCode": 403,
  "message": "Account is deactivated",
  "error": "Forbidden"
}
```

## Các case được xử lý

### 1. Validation cơ bản
- ✅ Kiểm tra các field bắt buộc (provider, providerId, email, name)
- ✅ Kiểm tra format email hợp lệ
- ✅ Kiểm tra provider hợp lệ (google, facebook)

### 2. Xử lý user
- ✅ Tạo user mới nếu chưa tồn tại
- ✅ Cập nhật thông tin user nếu đã tồn tại
- ✅ Kiểm tra user có bị khóa không (isActive)

### 3. Token management
- ✅ Tạo access token (expires in 1 day)
- ✅ Tạo refresh token (expires in 7 days)
- ✅ Lưu refresh token vào database

### 4. Error handling
- ✅ Missing required fields
- ✅ Invalid email format
- ✅ Invalid provider
- ✅ Account deactivated
- ✅ Internal server errors

## Cách sử dụng từ Frontend

### 1. Google Login

```javascript
// Sử dụng Google Identity Services
function handleGoogleLogin() {
  google.accounts.id.initialize({
    client_id: 'YOUR_GOOGLE_CLIENT_ID',
    callback: handleCredentialResponse
  });
  
  google.accounts.id.prompt();
}

async function handleCredentialResponse(response) {
  try {
    // Decode JWT token để lấy thông tin user
    const payload = JSON.parse(atob(response.credential.split('.')[1]));
    
    const socialLoginData = {
      provider: 'google',
      providerId: payload.sub,
      email: payload.email,
      name: payload.name,
      avatar: payload.picture,
      accessToken: response.credential
    };
    
    // Gửi lên server
    const response = await fetch('/auth/social-login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(socialLoginData)
    });
    
    const result = await response.json();
    
    if (result.success) {
      // Lưu tokens vào localStorage
      localStorage.setItem('accessToken', result.accessToken);
      localStorage.setItem('refreshToken', result.refreshToken);
      
      // Redirect hoặc update UI
      console.log('Login successful:', result.user);
    }
  } catch (error) {
    console.error('Login failed:', error);
  }
}
```

### 2. Facebook Login

```javascript
// Sử dụng Facebook SDK
function handleFacebookLogin() {
  FB.login(async function(response) {
    if (response.authResponse) {
      try {
        // Lấy thông tin user từ Facebook
        FB.api('/me', { fields: 'id,name,email,picture' }, async function(userInfo) {
          const socialLoginData = {
            provider: 'facebook',
            providerId: userInfo.id,
            email: userInfo.email,
            name: userInfo.name,
            avatar: userInfo.picture?.data?.url,
            accessToken: response.authResponse.accessToken
          };
          
          // Gửi lên server
          const response = await fetch('/auth/social-login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(socialLoginData)
          });
          
          const result = await response.json();
          
          if (result.success) {
            // Lưu tokens vào localStorage
            localStorage.setItem('accessToken', result.accessToken);
            localStorage.setItem('refreshToken', result.refreshToken);
            
            // Redirect hoặc update UI
            console.log('Login successful:', result.user);
          }
        });
      } catch (error) {
        console.error('Login failed:', error);
      }
    }
  }, { scope: 'email' });
}
```

## Refresh Token

API vẫn giữ nguyên tính năng refresh token:

### POST /auth/refresh

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## Logout

### POST /auth/logout

Cần gửi kèm Authorization header với access token.

## Lưu ý

1. **Bảo mật**: Hiện tại chưa verify access token từ OAuth provider. Có thể implement thêm sau.
2. **Rate limiting**: Nên thêm rate limiting cho endpoint này.
3. **Logging**: Nên thêm logging để track các lần đăng nhập.
4. **Validation**: Có thể thêm validation phức tạp hơn cho access token.

## Migration từ OAuth flow cũ

Nếu đang sử dụng OAuth flow cũ (redirect-based), có thể:

1. Giữ nguyên các endpoint cũ để backward compatibility
2. Frontend chuyển sang sử dụng SDK và gọi API mới
3. Dần dần deprecate các endpoint cũ

## Testing

Sử dụng Postman hoặc curl để test:

```bash
curl -X POST http://localhost:3000/auth/social-login \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "google",
    "providerId": "1234567890",
    "email": "test@example.com",
    "name": "Test User",
    "avatar": "https://example.com/avatar.jpg",
    "accessToken": "test-token"
  }'
```
