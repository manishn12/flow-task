export const APP_FROM_EMAIL = "onboarding@resend.dev";
// export const APP_FROM_EMAIL = "no-reply@flow-task.com";

export const GOOGLE_REDIRECT_URL = 'http://localhost:8000/api/v1/auth/google-redirect';
export const GOOGLE_STRATEGY_OBJ = {
  clientID: process.env.GOOGLE_CLIENT_ID as string,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
  callbackURL: 'http://localhost:8000/api/v1/auth/google/callback'
}