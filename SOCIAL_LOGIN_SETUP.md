# Social Login API Setup

This document explains how to set up and use the social login API for Facebook and Google authentication.

## Environment Variables

Create a `.env` file in the root directory with the following variables:

**IMPORTANT**: Copy the sample below and create your `.env` file in the root directory.

```env
# Database
MONGODB_URI=mongodb://localhost:27017/chat-app

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=1d
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_REFRESH_EXPIRES_IN=7d

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:1200/auth/google/callback

# Facebook OAuth
FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret
FACEBOOK_CALLBACK_URL=http://localhost:1200/auth/facebook/callback

# Server
PORT=1200
FRONTEND_URL=http://localhost:3000
```

## Setting up OAuth Applications

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" and create "OAuth 2.0 Client IDs"
5. Set authorized redirect URIs to: `http://localhost:1200/auth/google/callback`
6. Copy the Client ID and Client Secret to your `.env` file

### Facebook OAuth Setup

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app
3. Add "Facebook Login" product
4. Set valid OAuth redirect URIs to: `http://localhost:1200/auth/facebook/callback`
5. Copy the App ID and App Secret to your `.env` file

## API Endpoints

### Authentication Endpoints

#### Google Login
- **GET** `/auth/google` - Initiate Google OAuth flow
- **GET** `/auth/google/callback` - Google OAuth callback

#### Facebook Login
- **GET** `/auth/facebook` - Initiate Facebook OAuth flow
- **GET** `/auth/facebook/callback` - Facebook OAuth callback

#### Token Management
- **POST** `/auth/refresh` - Refresh access token
  ```json
  {
    "refreshToken": "your-refresh-token"
  }
  ```

#### User Management
- **POST** `/auth/logout` - Logout user (requires Bearer token)
- **GET** `/auth/profile` - Get user profile (requires Bearer token)

## Usage Examples

### Frontend Integration

```javascript
// Redirect to Google login
window.location.href = 'http://localhost:1200/auth/google';

// Redirect to Facebook login
window.location.href = 'http://localhost:1200/auth/facebook';

// After successful login, user will be redirected to:
// http://localhost:3000/auth/callback?access_token=...&refresh_token=...

// Extract tokens from URL
const urlParams = new URLSearchParams(window.location.search);
const accessToken = urlParams.get('access_token');
const refreshToken = urlParams.get('refresh_token');

// Store tokens and use for API calls
localStorage.setItem('accessToken', accessToken);
localStorage.setItem('refreshToken', refreshToken);

// Use token for authenticated requests
fetch('http://localhost:1200/auth/profile', {
  headers: {
    'Authorization': `Bearer ${accessToken}`
  }
});
```

### API Response Format

#### Successful Authentication
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john.doe@gmail.com",
    "avatar": "https://lh3.googleusercontent.com/...",
    "provider": "google"
  }
}
```

#### User Profile
```json
{
  "success": true,
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "email": "john.doe@gmail.com",
    "provider": "google"
  }
}
```

## Running the Application

1. Install dependencies:
   ```bash
   yarn install
   ```

2. Create a `.env` file in the root directory with the environment variables shown above.

3. Start MongoDB:
   ```bash
   docker-compose up -d
   ```

4. Run the application:
   ```bash
   yarn start:dev
   ```

5. The API will be available at `http://localhost:1200`

## API Documentation

- **Swagger UI**: `http://localhost:1200/api` - Interactive API documentation
- **API Base URL**: `http://localhost:1200`

## Quick Test

You can test the API endpoints:

1. **Health check**: `GET http://localhost:1200` - Should return the default NestJS response
2. **Google OAuth**: `GET http://localhost:1200/auth/google` - Redirects to Google OAuth (requires valid credentials)
3. **Facebook OAuth**: `GET http://localhost:1200/auth/facebook` - Redirects to Facebook OAuth (requires valid credentials)
4. **Refresh token**: `POST http://localhost:1200/auth/refresh` - Refresh access token
5. **User profile**: `GET http://localhost:1200/auth/profile` - Get user profile (requires Bearer token)
6. **Logout**: `POST http://localhost:1200/auth/logout` - Logout user (requires Bearer token)

## Features

### ✅ **Completed Features:**
- **Social Login**: Google and Facebook OAuth integration
- **JWT Authentication**: Access tokens and refresh tokens
- **User Management**: MongoDB integration with user profiles
- **API Documentation**: Swagger UI for interactive testing
- **Error Handling**: Global exception filter with detailed error responses
- **Request Validation**: DTO classes with class-validator
- **Unit Tests**: Test coverage for auth service
- **CORS Support**: Frontend integration ready
- **TypeScript**: Full type safety

### 🔧 **Technical Stack:**
- **Framework**: NestJS
- **Database**: MongoDB with Mongoose
- **Authentication**: Passport.js with JWT
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest
- **Validation**: class-validator

## Security Notes

- Always use HTTPS in production
- Keep your OAuth secrets secure
- Implement proper token expiration
- Use environment variables for all sensitive data
- Consider implementing rate limiting for authentication endpoints
- The application includes proper error handling and logging
