# Quick Start - Upload API

## 🚀 Cấu Hình Nhanh

### 1. Cập Nhật File .env
```bash
# Copy file example
cp env.example .env

# Mở file .env và thay thế phần Cloudflare R2:
R2_ACCOUNT_ID=b3e67237bb1efe8e2bb2f45e4aaace35
R2_ACCESS_KEY_ID=1296e05598ad0bc9d222a715aaee0da2
R2_SECRET_ACCESS_KEY=9af78c3efd4670043541e79a509f50c26d100df515ceca55d2a1c9cb43f8172e
R2_BUCKET_NAME=chat-app
R2_PUBLIC_URL=https://pub-7796f3efdef94632a6246fb7ada514fb.r2.dev
```

### 2. Khởi Động Server
```bash
npm run start:dev
```

## 📋 API Endpoints Đã Sẵn Sàng

Server đang chạy tại: `http://localhost:1200`

### Upload APIs:
- ✅ `POST /upload/file` - Upload bất kỳ file nào
- ✅ `POST /upload/image` - Upload chỉ ảnh
- ✅ `POST /upload/video` - Upload chỉ video  
- ✅ `POST /upload/audio` - Upload chỉ audio
- ✅ `POST /upload/document` - Upload chỉ documents
- ✅ `GET /upload/supported-types` - Lấy thông tin file types

### Chat APIs:
- ✅ `POST /chat/conversations` - Tạo cuộc trò chuyện
- ✅ `POST /chat/conversations/:id/messages` - Gửi tin nhắn
- ✅ `GET /chat/conversations/:id/messages` - Lấy lịch sử chat

### Auth APIs:
- ✅ `GET /auth/google` - Đăng nhập Google
- ✅ `GET /auth/facebook` - Đăng nhập Facebook
- ✅ `GET /auth/profile` - Lấy thông tin user

## 🔧 Test API

### 1. Swagger UI
Truy cập: `http://localhost:1200/api`

### 2. Test Authentication
```bash
# Test auth endpoint
curl -X GET http://localhost:1200/auth/profile
# Kết quả: 401 Unauthorized ✅
```

### 3. Test Upload (cần JWT token)
```bash
# Test upload endpoint
curl -X GET http://localhost:1200/upload/supported-types
# Kết quả: 401 Unauthorized ✅
```

## 🎯 Luồng Sử Dụng Hoàn Chỉnh

### 1. Đăng Nhập
```javascript
// Redirect đến Google OAuth
window.location.href = 'http://localhost:1200/auth/google';

// Hoặc Facebook OAuth  
window.location.href = 'http://localhost:1200/auth/facebook';
```

### 2. Upload File
```javascript
const formData = new FormData();
formData.append('file', selectedFile);

const response = await fetch('/upload/file', {
  method: 'POST',
  body: formData,
  headers: {
    'Authorization': `Bearer ${jwtToken}`
  }
});

const result = await response.json();
console.log('File URL:', result.fileUrl);
```

### 3. Gửi Tin Nhắn Với File
```javascript
// Kết nối WebSocket
const socket = io('ws://localhost:1200', {
  auth: { token: jwtToken }
});

// Gửi tin nhắn với file
socket.emit('send_message', {
  conversationId: 'conversation_id',
  message: {
    content: 'Đây là file',
    type: result.fileType,
    fileUrl: result.fileUrl,
    fileName: result.fileName
  }
});
```

## 📁 File Types Hỗ Trợ

### 🖼️ Images
- JPEG, PNG, GIF, WebP, SVG
- Max size: 100MB

### 🎥 Videos  
- MP4, AVI, MOV, WMV, FLV, WebM
- Max size: 100MB

### 🎵 Audio
- MP3, WAV, OGG, M4A, AAC
- Max size: 100MB

### 📄 Documents
- PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, CSV
- Max size: 100MB

## 🔗 URLs Sau Khi Upload

Files sẽ có URL dạng:
```
https://pub-7796f3efdef94632a6246fb7ada514fb.r2.dev/images/1234567890-abc123.jpg
https://pub-7796f3efdef94632a6246fb7ada514fb.r2.dev/videos/1234567892-ghi789.mp4
https://pub-7796f3efdef94632a6246fb7ada514fb.r2.dev/audio/1234567894-mno345.mp3
https://pub-7796f3efdef94632a6246fb7ada514fb.r2.dev/documents/1234567896-stu901.pdf
```

## 🛠️ Troubleshooting

### Lỗi Thường Gặp:

1. **"Unauthorized"**
   - Cần JWT token hợp lệ
   - Đăng nhập trước khi upload

2. **"File type not allowed"**
   - Kiểm tra file type trong whitelist
   - Sử dụng đúng endpoint

3. **"Failed to upload file"**
   - Kiểm tra R2 credentials trong .env
   - Kiểm tra network connection

### Kiểm Tra Logs:
```bash
# Xem server logs
npm run start:dev

# Hoặc check browser console
# F12 -> Network tab
```

## 🎉 Sẵn Sàng Sử Dụng!

API Upload của bạn đã được cấu hình hoàn chỉnh với Cloudflare R2 và sẵn sàng cho production! 🚀
