# Chat API Documentation

## Overview
This chat API provides real-time messaging functionality with support for both individual and group conversations using WebSocket connections.

## Features
- ✅ Individual chat (private conversations)
- ✅ Group chat (multiple participants)
- ✅ Real-time messaging via WebSocket
- ✅ Chat history retrieval
- ✅ Message read receipts
- ✅ Typing indicators
- ✅ Message editing and deletion
- ✅ Reply to messages
- ✅ File sharing support
- ✅ JWT Authentication

## API Endpoints

### Authentication
All endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### REST API Endpoints

#### 1. Create Conversation
```http
POST /chat/conversations
Content-Type: application/json
Authorization: Bearer <token>

{
  "type": "private" | "group",
  "participantIds": ["user1_id", "user2_id"],
  "name": "Group Name (optional for group chats)",
  "description": "Group Description (optional)",
  "avatar": "avatar_url (optional)"
}
```

#### 2. Get User Conversations
```http
GET /chat/conversations
Authorization: Bearer <token>
```

#### 3. Get Conversation by ID
```http
GET /chat/conversations/:id
Authorization: Bearer <token>
```

#### 4. Send Message
```http
POST /chat/conversations/:id/messages
Content-Type: application/json
Authorization: Bearer <token>

{
  "content": "Message content",
  "type": "text" | "image" | "file" | "system",
  "fileUrl": "file_url (optional)",
  "fileName": "file_name (optional)",
  "replyTo": "message_id (optional)"
}
```

#### 5. Get Chat History
```http
GET /chat/conversations/:id/messages?page=1&limit=50
Authorization: Bearer <token>
```

#### 6. Mark Message as Read
```http
PUT /chat/messages/:id/read
Authorization: Bearer <token>
```

#### 7. Mark All Messages as Read
```http
PUT /chat/conversations/:id/read
Authorization: Bearer <token>
```

#### 8. Edit Message
```http
PUT /chat/messages/:id
Content-Type: application/json
Authorization: Bearer <token>

{
  "content": "New message content"
}
```

#### 9. Delete Message
```http
DELETE /chat/messages/:id
Authorization: Bearer <token>
```

## WebSocket Events

### Connection
Connect to WebSocket with authentication:
```javascript
const socket = io('ws://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

### Client Events (Send to Server)

#### 1. Join Conversation
```javascript
socket.emit('join_conversation', {
  conversationId: 'conversation_id'
});
```

#### 2. Leave Conversation
```javascript
socket.emit('leave_conversation', {
  conversationId: 'conversation_id'
});
```

#### 3. Send Message
```javascript
socket.emit('send_message', {
  conversationId: 'conversation_id',
  message: {
    content: 'Message content',
    type: 'text',
    replyTo: 'message_id (optional)'
  }
});
```

#### 4. Typing Start
```javascript
socket.emit('typing_start', {
  conversationId: 'conversation_id'
});
```

#### 5. Typing Stop
```javascript
socket.emit('typing_stop', {
  conversationId: 'conversation_id'
});
```

#### 6. Mark Message as Read
```javascript
socket.emit('mark_as_read', {
  conversationId: 'conversation_id',
  messageId: 'message_id'
});
```

### Server Events (Receive from Server)

#### 1. New Message
```javascript
socket.on('new_message', (message) => {
  console.log('New message:', message);
});
```

#### 2. User Typing
```javascript
socket.on('user_typing', (data) => {
  console.log('User typing:', data);
  // data = { userId, conversationId, isTyping }
});
```

#### 3. Message Read
```javascript
socket.on('message_read', (data) => {
  console.log('Message read:', data);
  // data = { messageId, readBy }
});
```

#### 4. Conversation Updated
```javascript
socket.on('conversation_updated', (data) => {
  console.log('Conversation updated:', data);
  // data = { conversationId, lastMessage }
});
```

#### 5. Error
```javascript
socket.on('error', (error) => {
  console.error('Socket error:', error);
});
```

## Data Models

### Conversation
```typescript
{
  id: string;
  type: 'private' | 'group';
  participants: string[];
  name?: string;
  description?: string;
  avatar?: string;
  createdBy: string;
  lastMessage?: Message;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Message
```typescript
{
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: 'text' | 'image' | 'file' | 'system';
  fileUrl?: string;
  fileName?: string;
  readBy: string[];
  replyTo?: string;
  isEdited: boolean;
  isDeleted: boolean;
  editedAt?: Date;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### Chat History Response
```typescript
{
  conversation: Conversation;
  messages: Message[];
  totalMessages: number;
  page: number;
  limit: number;
}
```

## Usage Examples

### Frontend Integration (React/JavaScript)

```javascript
import io from 'socket.io-client';

class ChatService {
  constructor(token) {
    this.socket = io('ws://localhost:3000', {
      auth: { token }
    });
    this.setupEventListeners();
  }

  setupEventListeners() {
    this.socket.on('new_message', (message) => {
      // Handle new message
      this.onNewMessage(message);
    });

    this.socket.on('user_typing', (data) => {
      // Handle typing indicator
      this.onUserTyping(data);
    });
  }

  joinConversation(conversationId) {
    this.socket.emit('join_conversation', { conversationId });
  }

  sendMessage(conversationId, content, type = 'text') {
    this.socket.emit('send_message', {
      conversationId,
      message: { content, type }
    });
  }

  startTyping(conversationId) {
    this.socket.emit('typing_start', { conversationId });
  }

  stopTyping(conversationId) {
    this.socket.emit('typing_stop', { conversationId });
  }
}
```

### Creating a Private Chat
```javascript
// Create private conversation between two users
const response = await fetch('/chat/conversations', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    type: 'private',
    participantIds: ['user1_id', 'user2_id']
  })
});
```

### Creating a Group Chat
```javascript
// Create group conversation
const response = await fetch('/chat/conversations', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    type: 'group',
    participantIds: ['user1_id', 'user2_id', 'user3_id'],
    name: 'My Group Chat',
    description: 'A group for discussing projects'
  })
});
```

## Error Handling

The API returns standard HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

Error responses include a message field:
```json
{
  "statusCode": 400,
  "message": "Bad request details",
  "error": "Bad Request"
}
```

## WebSocket Connection Issues

If WebSocket connection fails:
1. Check JWT token validity
2. Ensure token is included in auth object
3. Verify server is running and WebSocket is enabled
4. Check CORS settings if connecting from different domain

## Security Considerations

1. All endpoints require JWT authentication
2. Users can only access conversations they participate in
3. Users can only edit/delete their own messages
4. WebSocket connections are authenticated using JWT
5. File uploads should be validated and sanitized
6. Rate limiting should be implemented for production use
