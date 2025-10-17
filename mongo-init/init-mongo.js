// MongoDB initialization script
db = db.getSiblingDB('chat_app');

// Create collections
db.createCollection('users');
db.createCollection('messages');
db.createCollection('rooms');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "username": 1 }, { unique: true });
db.messages.createIndex({ "roomId": 1, "createdAt": 1 });
db.messages.createIndex({ "senderId": 1 });
db.rooms.createIndex({ "name": 1 }, { unique: true });

print('Database initialized successfully');
