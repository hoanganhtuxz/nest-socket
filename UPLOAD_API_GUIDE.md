# Upload API Guide - Cloudflare R2

## Tổng Quan
API Upload cho phép upload các loại file khác nhau lên Cloudflare R2 và tích hợp với Chat API.

## Các Loại File Hỗ Trợ

### 🖼️ **Images**
- JPEG, PNG, GIF, WebP, SVG
- Kích thước tối đa: 100MB

### 🎥 **Videos**
- MP4, AVI, MOV, WMV, FLV, WebM
- Kích thước tối đa: 100MB

### 🎵 **Audio**
- MP3, WAV, OGG, M4A, AAC
- Kích thước tối đa: 100MB

### 📄 **Documents**
- PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, CSV
- Kích thước tối đa: 100MB

## API Endpoints

### 1. Upload Bất Kỳ File Nào
```http
POST /upload/file
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data

Form Data:
- file: [file binary]
```

### 2. Upload Chỉ Ảnh
```http
POST /upload/image
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data

Form Data:
- file: [image file]
```

### 3. Upload Chỉ Video
```http
POST /upload/video
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data

Form Data:
- file: [video file]
```

### 4. Upload Chỉ Audio
```http
POST /upload/audio
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data

Form Data:
- file: [audio file]
```

### 5. Upload Chỉ Document
```http
POST /upload/document
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data

Form Data:
- file: [document file]
```

### 6. Lấy Thông Tin File Types Hỗ Trợ
```http
GET /upload/supported-types
Authorization: Bearer <jwt-token>
```

## Response Format

### Thành Công (201)
```json
{
  "success": true,
  "fileUrl": "https://pub-xxx.r2.dev/images/1234567890-abc123.jpg",
  "fileName": "photo.jpg",
  "fileSize": 1024000,
  "mimeType": "image/jpeg",
  "fileType": "image"
}
```

### Lỗi (400)
```json
{
  "success": false,
  "statusCode": 400,
  "message": "File type image/bmp is not allowed",
  "error": "Bad Request"
}
```

## Cấu Hình Cloudflare R2

### 1. Tạo R2 Bucket
1. Đăng nhập Cloudflare Dashboard
2. Vào R2 Object Storage
3. Tạo bucket mới
4. Cấu hình public access

### 2. Tạo API Token
1. Vào "Manage R2 API Tokens"
2. Tạo token mới với quyền "Object Read & Write"
3. Lưu lại Account ID, Access Key ID, Secret Access Key

### 3. Cấu Hình Environment
```env
# Cloudflare R2
R2_ACCOUNT_ID=your-cloudflare-account-id
R2_ACCESS_KEY_ID=your-r2-access-key-id
R2_SECRET_ACCESS_KEY=your-r2-secret-access-key
R2_BUCKET_NAME=your-r2-bucket-name
R2_PUBLIC_URL=https://pub-xxx.r2.dev
```

## Ví Dụ Sử Dụng

### JavaScript/Frontend
```javascript
// Upload file
async function uploadFile(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/upload/file', {
    method: 'POST',
    body: formData,
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const result = await response.json();
  
  if (result.success) {
    console.log('File uploaded:', result.fileUrl);
    return result.fileUrl;
  } else {
    throw new Error(result.message);
  }
}

// Upload ảnh
async function uploadImage(imageFile) {
  const formData = new FormData();
  formData.append('file', imageFile);

  const response = await fetch('/upload/image', {
    method: 'POST',
    body: formData,
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  return await response.json();
}
```

### React Component
```jsx
import React, { useState } from 'react';

const FileUpload = ({ onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/upload/file', {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const result = await response.json();
      
      if (result.success) {
        onUploadSuccess(result);
      } else {
        alert('Upload failed: ' + result.message);
      }
    } catch (error) {
      alert('Upload error: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <input
        type="file"
        onChange={handleFileUpload}
        disabled={uploading}
      />
      {uploading && <p>Uploading...</p>}
    </div>
  );
};

export default FileUpload;
```

### Tích Hợp Với Chat
```javascript
// Upload file và gửi tin nhắn
async function sendFileMessage(conversationId, file) {
  // 1. Upload file
  const formData = new FormData();
  formData.append('file', file);
  
  const uploadResponse = await fetch('/upload/file', {
    method: 'POST',
    body: formData,
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  const uploadResult = await uploadResponse.json();
  
  if (!uploadResult.success) {
    throw new Error(uploadResult.message);
  }
  
  // 2. Gửi tin nhắn với file URL
  socket.emit('send_message', {
    conversationId: conversationId,
    message: {
      content: `Gửi file: ${uploadResult.fileName}`,
      type: uploadResult.fileType,
      fileUrl: uploadResult.fileUrl,
      fileName: uploadResult.fileName
    }
  });
}
```

## Cấu Trúc Thư Mục R2

Files được tổ chức theo loại:
```
bucket-name/
├── images/
│   ├── 1234567890-abc123.jpg
│   ├── 1234567891-def456.png
│   └── ...
├── videos/
│   ├── 1234567892-ghi789.mp4
│   └── ...
├── audio/
│   ├── 1234567893-jkl012.mp3
│   └── ...
└── documents/
    ├── 1234567894-mno345.pdf
    └── ...
```

## Lưu Ý Quan Trọng

1. **Authentication**: Tất cả endpoints đều yêu cầu JWT token
2. **File Size**: Giới hạn 100MB cho mỗi file
3. **File Types**: Chỉ cho phép các loại file được định nghĩa
4. **Security**: Files được lưu với tên ngẫu nhiên để bảo mật
5. **CDN**: Cloudflare R2 tự động có CDN, tốc độ tải nhanh
6. **Cost**: R2 miễn phí 10GB storage + 1M requests/tháng

## Troubleshooting

### Lỗi Upload
- Kiểm tra file size < 100MB
- Kiểm tra file type được hỗ trợ
- Kiểm tra JWT token hợp lệ
- Kiểm tra R2 credentials

### Lỗi Configuration
- Kiểm tra R2_ACCOUNT_ID
- Kiểm tra R2_ACCESS_KEY_ID
- Kiểm tra R2_SECRET_ACCESS_KEY
- Kiểm tra R2_BUCKET_NAME
- Kiểm tra R2_PUBLIC_URL

### Performance
- Sử dụng CDN của Cloudflare
- Optimize file size trước khi upload
- Sử dụng progressive upload cho file lớn

## Security Best Practices

1. **File Validation**: Luôn validate file type và size
2. **Access Control**: Sử dụng JWT authentication
3. **File Naming**: Tên file ngẫu nhiên để tránh guess
4. **CORS**: Cấu hình CORS phù hợp
5. **Rate Limiting**: Giới hạn số lượng upload per user
