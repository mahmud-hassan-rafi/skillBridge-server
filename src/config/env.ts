type EnvironmentVar =
  | "PORT"
  | "FRONTEND_URL"
  | "MONGO_URI"
  | "JWT_SECRET"
  | "CLOUDINARY_NAME"
  | "CLOUDINARY_API_KEY"
  | "CLOUDINARY_API_SECRET"
  | "NODE_ENV"
  | "STRIPE_SECRET_KEY"
  | "STRIPE_WEBHOOK_SECRET"
  | "EMAIL_USER"
  | "BETTER_AUTH_SECRET"
  | "BETTER_AUTH_URL"
  | "GOOGLE_CLIENT_ID"
  | "GOOGLE_CLIENT_SECRET";

export const getRequiredEnv = (name: EnvironmentVar): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};
