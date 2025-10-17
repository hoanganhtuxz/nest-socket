export interface AuthUser {
  userId: string;
  email: string;
  provider: string;
}

export interface OAuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  picture: string;
  accessToken: string;
  refreshToken: string;
  name: string;
}

declare global {
  namespace Express {
    interface User extends AuthUser {}
  }
}
