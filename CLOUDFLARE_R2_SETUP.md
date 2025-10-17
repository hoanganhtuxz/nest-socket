# Cấu Hình Cloudflare R2

## Thông Tin Của Bạn

Dựa trên thông tin bạn cung cấp, hãy cập nhật file `.env` với các giá trị sau:

```env
# Cloudflare R2
R2_ACCOUNT_ID=b3e67237bb1efe8e2bb2f45e4aaace35
R2_ACCESS_KEY_ID=1296e05598ad0bc9d222a715aaee0da2
R2_SECRET_ACCESS_KEY=9af78c3efd4670043541e79a509f50c26d100df515ceca55d2a1c9cb43f8172e
R2_BUCKET_NAME=chat-app
R2_PUBLIC_URL=https://pub-7796f3efdef94632a6246fb7ada514fb.r2.dev
```

## Cách Cấu Hình

### 1. Tạo File .env
```bash
cp env.example .env
```

### 2. Cập Nhật File .env
Mở file `.env` và thay thế phần Cloudflare R2 bằng thông tin trên.

### 3. Khởi Động Lại Server
```bash
npm run start:dev
```

## Kiểm Tra Cấu Hình

### 1. Test Upload API
```bash
# Test endpoint
curl -X GET http://localhost:1200/upload/supported-types \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 2. Test Upload File
```bash
# Upload một file test
curl -X POST http://localhost:1200/upload/file \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@test-image.jpg"
```

## Cấu Trúc R2 Bucket

Sau khi upload, files sẽ được tổ chức như sau:

```
chat-app/
├── images/
│   ├── 1234567890-abc123.jpg
│   └── 1234567891-def456.png
├── videos/
│   ├── 1234567892-ghi789.mp4
│   └── 1234567893-jkl012.avi
├── audio/
│   ├── 1234567894-mno345.mp3
│   └── 1234567895-pqr678.wav
└── documents/
    ├── 1234567896-stu901.pdf
    └── 1234567897-vwx234.docx
```

## Public URLs

Files sẽ có URL dạng:
```
https://pub-7796f3efdef94632a6246fb7ada514fb.r2.dev/images/1234567890-abc123.jpg
https://pub-7796f3efdef94632a6246fb7ada514fb.r2.dev/videos/1234567892-ghi789.mp4
https://pub-7796f3efdef94632a6246fb7ada514fb.r2.dev/audio/1234567894-mno345.mp3
https://pub-7796f3efdef94632a6246fb7ada514fb.r2.dev/documents/1234567896-stu901.pdf
```

## Ví Dụ Sử Dụng

### Frontend JavaScript
```javascript
// Upload file
const formData = new FormData();
formData.append('file', selectedFile);

const response = await fetch('/upload/file', {
  method: 'POST',
  body: formData,
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const result = await response.json();
console.log('File URL:', result.fileUrl);
// Output: https://pub-7796f3efdef94632a6246fb7ada514fb.r2.dev/images/1234567890-abc123.jpg

// Sử dụng trong chat
socket.emit('send_message', {
  conversationId: 'conv_123',
  message: {
    content: 'Đây là ảnh',
    type: 'image',
    fileUrl: result.fileUrl,
    fileName: result.fileName
  }
});
```

## Troubleshooting

### Lỗi Thường Gặp

1. **"Failed to upload file"**
   - Kiểm tra R2 credentials
   - Kiểm tra bucket name đúng
   - Kiểm tra network connection

2. **"File type not allowed"**
   - Kiểm tra file type trong whitelist
   - Sử dụng đúng endpoint (/upload/image cho ảnh)

3. **"File size exceeds limit"**
   - Giảm kích thước file xuống < 100MB
   - Compress file trước khi upload

### Kiểm Tra Logs
```bash
# Xem logs server
npm run start:dev

# Hoặc check console browser
# F12 -> Network tab -> Xem request/response
```

## Bảo Mật

⚠️ **QUAN TRỌNG**: Không commit file `.env` vào Git!

```bash
# Đảm bảo .env trong .gitignore
echo ".env" >> .gitignore
```

## Performance Tips

1. **Optimize Images**: Compress trước khi upload
2. **Use CDN**: Cloudflare R2 tự động có CDN
3. **Progressive Upload**: Cho file lớn, upload từng chunk
4. **Cache Headers**: Set appropriate cache headers

## Monitoring

Theo dõi usage trong Cloudflare Dashboard:
- Storage usage
- Request count
- Bandwidth usage
- Error rates

## Cost Optimization

- R2 miễn phí 10GB storage
- 1M requests/tháng miễn phí
- Không tính phí egress (download)
- Chỉ tính phí storage và requests
