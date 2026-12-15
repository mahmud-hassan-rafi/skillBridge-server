import type { Types } from "mongoose";

export interface IUser {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  email: string;
  emailVerified: boolean;
  name: string;
  image?: string | null | undefined;
  firstname: string;
  lastname: string;
  gender: string;
  role: string;
}

export interface ISession {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  expiresAt: Date;
  token: string;
  ipAddress?: string | null | undefined;
  userAgent?: string | null | undefined;
}

declare global {
  namespace Express {
    interface Request {
      user: IUser;
      instructor: IUser;
      session: ISession;
    }
  }
}

export {};
