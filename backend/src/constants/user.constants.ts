export enum UserRoles {
  ADMIN = "admin",
  MANAGER = "manager",
  MEMBER = "member",
}

export const ACCESS_TOKEN = 'access_token';
export const REFRESH_TOKEN = 'refresh_token';
export const LOGIN_ATTEMPTS_LIMIT = 3;

export const ACCESS_TOKEN_VALIDITY = 15 * 60; // 15 minutes in seconds
export const REFRESH_TOKEN_VALIDITY = 7 * 24 * 60 * 60; // 7 days in seconds

export const getCookiesOptions = (validityInSeconds: number) => {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    maxAge: validityInSeconds * 1000, // Convert seconds to milliseconds
  };
}

export const RESET_PASSWORD_TOKEN_VALIDITY = 15 * 60 * 1000; // 15 minutes in milliseconds