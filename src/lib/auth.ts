import { betterAuth, string } from "better-auth";
import { getRequiredEnv } from "../config/env.js";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import connectToDB from "../config/db.js";
import { createAuthMiddleware } from "better-auth/api";

const connection = await connectToDB();

if (!connection) {
  throw new Error("database connection error");
}

const db = connection.db!;

export const auth = betterAuth({
  appName: "skillbridge",
  secret: getRequiredEnv("BETTER_AUTH_SECRET"),
  baseURL: getRequiredEnv("BETTER_AUTH_URL"),
  database: mongodbAdapter(db),
  trustedOrigins: [
    "http://localhost:5173",
    "http://192.168.43.127:5173",
    "https://skillbridge-orcin.vercel.app",
  ],

  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  socialProviders: {
    google: {
      clientId: getRequiredEnv("GOOGLE_CLIENT_ID"),
      clientSecret: getRequiredEnv("GOOGLE_CLIENT_SECRET"),
    },
  },
  user: {
    deleteUser: {
      enabled: true,
    },
    additionalFields: {
      firstname: {
        type: "string",
        required: true,
      },
      lastname: {
        type: "string",
        required: true,
      },
      gender: {
        type: "string",
        required: true,
        defaultValue: "male",
      },
      role: {
        type: "string",
        required: true,
        defaultValue: "student",
      },
    },
  },
  advanced: {
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
    },
  },
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      const newSession = ctx.context.newSession;

      if (!newSession) return;

      const userId = newSession.user.id;
      const currentToken = newSession.session.token;

      const sessionsList =
        await ctx.context.internalAdapter.listSessions(userId);

      const oldSessions = sessionsList.filter(
        (session) => session.token !== currentToken,
      );

      await Promise.all(
        oldSessions.map((session) => {
          ctx.context.internalAdapter.deleteSession(session.token);
        }),
      );
    }),
  },
});
