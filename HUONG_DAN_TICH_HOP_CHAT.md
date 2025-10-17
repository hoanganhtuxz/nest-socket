# Hướng Dẫn Tích Hợp Chat API

## Tổng Quan
API Chat này cung cấp chức năng nhắn tin thời gian thực với hỗ trợ chat cá nhân và nhóm thông qua WebSocket.

## Tính Năng
- ✅ Chat cá nhân (cuộc trò chuyện riêng tư)
- ✅ Chat nhóm (nhiều người tham gia)
- ✅ Nhắn tin thời gian thực qua WebSocket
- ✅ Lấy lịch sử chat
- ✅ Xác nhận đã đọc tin nhắn
- ✅ Hiển thị đang gõ
- ✅ Chỉnh sửa và xóa tin nhắn
- ✅ Trả lời tin nhắn
- ✅ Chia sẻ file
- ✅ Xác thực JWT

## Cài Đặt Dependencies

### 1. Cài đặt các package cần thiết
```bash
npm install @nestjs/websockets @nestjs/platform-socket.io socket.io
```

### 2. Cài đặt types (nếu cần)
```bash
npm install --save-dev @types/socket.io
```

## Cấu Hình Environment

Thêm vào file `.env`:
```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# Database
MONGODB_URI=mongodb://localhost:27017/chat-app

# Server
PORT=3000
```

## API Endpoints

### Authentication
Tất cả endpoints đều yêu cầu JWT authentication. Thêm token vào header:
```
Authorization: Bearer <your-jwt-token>
```

### REST API Endpoints

#### 1. Tạo Cuộc Trò Chuyện
```http
POST /chat/conversations
Content-Type: application/json
Authorization: Bearer <token>

{
  "type": "private" | "group",
  "participantIds": ["user1_id", "user2_id"],
  "name": "Tên nhóm (tùy chọn cho chat nhóm)",
  "description": "Mô tả nhóm (tùy chọn)",
  "avatar": "url_avatar (tùy chọn)"
}
```

#### 2. Lấy Danh Sách Cuộc Trò Chuyện
```http
GET /chat/conversations
Authorization: Bearer <token>
```

#### 3. Lấy Cuộc Trò Chuyện Theo ID
```http
GET /chat/conversations/:id
Authorization: Bearer <token>
```

#### 4. Gửi Tin Nhắn
```http
POST /chat/conversations/:id/messages
Content-Type: application/json
Authorization: Bearer <token>

{
  "content": "Nội dung tin nhắn",
  "type": "text" | "image" | "file" | "system",
  "fileUrl": "url_file (tùy chọn)",
  "fileName": "tên_file (tùy chọn)",
  "replyTo": "message_id (tùy chọn)"
}
```

#### 5. Lấy Lịch Sử Chat
```http
GET /chat/conversations/:id/messages?page=1&limit=50
Authorization: Bearer <token>
```

#### 6. Đánh Dấu Tin Nhắn Đã Đọc
```http
PUT /chat/messages/:id/read
Authorization: Bearer <token>
```

#### 7. Đánh Dấu Tất Cả Tin Nhắn Đã Đọc
```http
PUT /chat/conversations/:id/read
Authorization: Bearer <token>
```

#### 8. Chỉnh Sửa Tin Nhắn
```http
PUT /chat/messages/:id
Content-Type: application/json
Authorization: Bearer <token>

{
  "content": "Nội dung tin nhắn mới"
}
```

#### 9. Xóa Tin Nhắn
```http
DELETE /chat/messages/:id
Authorization: Bearer <token>
```

## WebSocket Integration

### Kết Nối WebSocket
```javascript
import io from 'socket.io-client';

const socket = io('ws://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
});

socket.on('connect', () => {
  console.log('Đã kết nối WebSocket');
});
```

### Events Gửi Đến Server

#### 1. Tham Gia Cuộc Trò Chuyện
```javascript
socket.emit('join_conversation', {
  conversationId: 'conversation_id'
});
```

#### 2. Rời Cuộc Trò Chuyện
```javascript
socket.emit('leave_conversation', {
  conversationId: 'conversation_id'
});
```

#### 3. Gửi Tin Nhắn
```javascript
socket.emit('send_message', {
  conversationId: 'conversation_id',
  message: {
    content: 'Nội dung tin nhắn',
    type: 'text',
    replyTo: 'message_id (tùy chọn)'
  }
});
```

#### 4. Bắt Đầu Gõ
```javascript
socket.emit('typing_start', {
  conversationId: 'conversation_id'
});
```

#### 5. Dừng Gõ
```javascript
socket.emit('typing_stop', {
  conversationId: 'conversation_id'
});
```

#### 6. Đánh Dấu Đã Đọc
```javascript
socket.emit('mark_as_read', {
  conversationId: 'conversation_id',
  messageId: 'message_id'
});
```

### Events Nhận Từ Server

#### 1. Tin Nhắn Mới
```javascript
socket.on('new_message', (message) => {
  console.log('Tin nhắn mới:', message);
  // Xử lý tin nhắn mới
});
```

#### 2. Người Dùng Đang Gõ
```javascript
socket.on('user_typing', (data) => {
  console.log('Người dùng đang gõ:', data);
  // data = { userId, conversationId, isTyping }
});
```

#### 3. Tin Nhắn Đã Đọc
```javascript
socket.on('message_read', (data) => {
  console.log('Tin nhắn đã đọc:', data);
  // data = { messageId, readBy }
});
```

#### 4. Cuộc Trò Chuyện Được Cập Nhật
```javascript
socket.on('conversation_updated', (data) => {
  console.log('Cuộc trò chuyện được cập nhật:', data);
  // data = { conversationId, lastMessage }
});
```

#### 5. Lỗi
```javascript
socket.on('error', (error) => {
  console.error('Lỗi WebSocket:', error);
});
```

## Ví Dụ Tích Hợp Frontend

### React Component
```jsx
import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';

const ChatComponent = ({ token, conversationId }) => {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);

  useEffect(() => {
    // Kết nối WebSocket
    const newSocket = io('ws://localhost:3000', {
      auth: { token }
    });

    setSocket(newSocket);

    // Lắng nghe events
    newSocket.on('new_message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    newSocket.on('user_typing', (data) => {
      if (data.isTyping) {
        setTypingUsers(prev => [...prev.filter(u => u !== data.userId), data.userId]);
      } else {
        setTypingUsers(prev => prev.filter(u => u !== data.userId));
      }
    });

    // Tham gia cuộc trò chuyện
    newSocket.emit('join_conversation', { conversationId });

    return () => {
      newSocket.disconnect();
    };
  }, [token, conversationId]);

  const sendMessage = () => {
    if (newMessage.trim() && socket) {
      socket.emit('send_message', {
        conversationId,
        message: {
          content: newMessage,
          type: 'text'
        }
      });
      setNewMessage('');
    }
  };

  const handleTyping = () => {
    if (socket) {
      socket.emit('typing_start', { conversationId });
      
      // Tự động dừng gõ sau 3 giây
      setTimeout(() => {
        socket.emit('typing_stop', { conversationId });
      }, 3000);
    }
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map(message => (
          <div key={message.id} className="message">
            <div className="message-content">{message.content}</div>
            <div className="message-time">
              {new Date(message.createdAt).toLocaleTimeString()}
            </div>
          </div>
        ))}
      </div>

      {typingUsers.length > 0 && (
        <div className="typing-indicator">
          {typingUsers.length} người đang gõ...
        </div>
      )}

      <div className="message-input">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => {
            setNewMessage(e.target.value);
            handleTyping();
          }}
          placeholder="Nhập tin nhắn..."
        />
        <button onClick={sendMessage}>Gửi</button>
      </div>
    </div>
  );
};

export default ChatComponent;
```

### Vue.js Component
```vue
<template>
  <div class="chat-container">
    <div class="messages">
      <div 
        v-for="message in messages" 
        :key="message.id" 
        class="message"
      >
        <div class="message-content">{{ message.content }}</div>
        <div class="message-time">
          {{ formatTime(message.createdAt) }}
        </div>
      </div>
    </div>

    <div v-if="typingUsers.length > 0" class="typing-indicator">
      {{ typingUsers.length }} người đang gõ...
    </div>

    <div class="message-input">
      <input
        v-model="newMessage"
        @input="handleTyping"
        @keyup.enter="sendMessage"
        placeholder="Nhập tin nhắn..."
      />
      <button @click="sendMessage">Gửi</button>
    </div>
  </div>
</template>

<script>
import io from 'socket.io-client';

export default {
  name: 'ChatComponent',
  props: {
    token: String,
    conversationId: String
  },
  data() {
    return {
      socket: null,
      messages: [],
      newMessage: '',
      typingUsers: []
    };
  },
  mounted() {
    this.connectSocket();
  },
  beforeUnmount() {
    if (this.socket) {
      this.socket.disconnect();
    }
  },
  methods: {
    connectSocket() {
      this.socket = io('ws://localhost:3000', {
        auth: { token: this.token }
      });

      this.socket.on('new_message', (message) => {
        this.messages.push(message);
      });

      this.socket.on('user_typing', (data) => {
        if (data.isTyping) {
          this.typingUsers.push(data.userId);
        } else {
          this.typingUsers = this.typingUsers.filter(u => u !== data.userId);
        }
      });

      this.socket.emit('join_conversation', { 
        conversationId: this.conversationId 
      });
    },
    sendMessage() {
      if (this.newMessage.trim() && this.socket) {
        this.socket.emit('send_message', {
          conversationId: this.conversationId,
          message: {
            content: this.newMessage,
            type: 'text'
          }
        });
        this.newMessage = '';
      }
    },
    handleTyping() {
      if (this.socket) {
        this.socket.emit('typing_start', { 
          conversationId: this.conversationId 
        });
        
        setTimeout(() => {
          this.socket.emit('typing_stop', { 
            conversationId: this.conversationId 
          });
        }, 3000);
      }
    },
    formatTime(dateString) {
      return new Date(dateString).toLocaleTimeString('vi-VN');
    }
  }
};
</script>
```

## Ví Dụ Tạo Cuộc Trò Chuyện

### Tạo Chat Cá Nhân
```javascript
const createPrivateChat = async (otherUserId, token) => {
  try {
    const response = await fetch('/chat/conversations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        type: 'private',
        participantIds: [otherUserId]
      })
    });
    
    const conversation = await response.json();
    console.log('Chat cá nhân đã được tạo:', conversation);
    return conversation;
  } catch (error) {
    console.error('Lỗi tạo chat cá nhân:', error);
  }
};
```

### Tạo Chat Nhóm
```javascript
const createGroupChat = async (participantIds, groupName, token) => {
  try {
    const response = await fetch('/chat/conversations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        type: 'group',
        participantIds: participantIds,
        name: groupName,
        description: 'Mô tả nhóm chat'
      })
    });
    
    const conversation = await response.json();
    console.log('Chat nhóm đã được tạo:', conversation);
    return conversation;
  } catch (error) {
    console.error('Lỗi tạo chat nhóm:', error);
  }
};
```

## Lấy Lịch Sử Chat

```javascript
const getChatHistory = async (conversationId, page = 1, limit = 50, token) => {
  try {
    const response = await fetch(
      `/chat/conversations/${conversationId}/messages?page=${page}&limit=${limit}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    
    const chatHistory = await response.json();
    console.log('Lịch sử chat:', chatHistory);
    return chatHistory;
  } catch (error) {
    console.error('Lỗi lấy lịch sử chat:', error);
  }
};
```

## Xử Lý Lỗi

```javascript
const handleApiError = (error) => {
  switch (error.status) {
    case 400:
      console.error('Yêu cầu không hợp lệ:', error.message);
      break;
    case 401:
      console.error('Không có quyền truy cập:', error.message);
      // Redirect to login
      break;
    case 403:
      console.error('Bị cấm:', error.message);
      break;
    case 404:
      console.error('Không tìm thấy:', error.message);
      break;
    case 500:
      console.error('Lỗi server:', error.message);
      break;
    default:
      console.error('Lỗi không xác định:', error.message);
  }
};
```

## CSS Cơ Bản

```css
.chat-container {
  display: flex;
  flex-direction: column;
  height: 500px;
  border: 1px solid #ccc;
  border-radius: 8px;
  overflow: hidden;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  background-color: #f5f5f5;
}

.message {
  margin-bottom: 10px;
  padding: 8px 12px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0,0,0,0.1);
}

.message-content {
  margin-bottom: 4px;
  word-wrap: break-word;
}

.message-time {
  font-size: 12px;
  color: #666;
  text-align: right;
}

.typing-indicator {
  padding: 5px 10px;
  font-style: italic;
  color: #666;
  background-color: #f0f0f0;
}

.message-input {
  display: flex;
  padding: 10px;
  background-color: white;
  border-top: 1px solid #ccc;
}

.message-input input {
  flex: 1;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  margin-right: 8px;
}

.message-input button {
  padding: 8px 16px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.message-input button:hover {
  background-color: #0056b3;
}
```

## Lưu Ý Quan Trọng

1. **Authentication**: Luôn gửi JWT token trong header hoặc WebSocket auth
2. **Error Handling**: Xử lý lỗi một cách phù hợp
3. **Reconnection**: Tự động kết nối lại WebSocket khi mất kết nối
4. **Rate Limiting**: Giới hạn tần suất gửi tin nhắn để tránh spam
5. **File Upload**: Validate file trước khi upload
6. **Security**: Không expose sensitive data trong frontend

## Troubleshooting

### WebSocket không kết nối được
- Kiểm tra JWT token có hợp lệ không
- Kiểm tra server có chạy không
- Kiểm tra CORS settings

### Tin nhắn không hiển thị
- Kiểm tra user có trong participants không
- Kiểm tra conversation có active không
- Kiểm tra WebSocket events có được emit đúng không

### Lỗi 403 Forbidden
- Kiểm tra user có quyền truy cập conversation không
- Kiểm tra JWT token có hết hạn không

## Kết Luận

Chat API này cung cấp đầy đủ chức năng cho ứng dụng chat thời gian thực. Với WebSocket integration và REST API, bạn có thể xây dựng một ứng dụng chat hoàn chỉnh với trải nghiệm người dùng mượt mà.
