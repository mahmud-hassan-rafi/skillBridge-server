import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectToDB from "./config/db.js";
import authRouter from "./routes/auth.routes.js";
import meRouter from "./routes/me.routes.js";
import { isAuthenticatedMiddlewares } from "./middlewares/Auth.middleware.js";
import paymentRouter from "./routes/payment.route.js";
import courseRouter from "./modules/(student)/course/routes/course.route.js";
import enrollmentRouter from "./routes/enrollment.route.js";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";

await connectToDB();

const app = express();

// middlewares
const corsOptions = {
  origin: [
    "http://localhost:5173",
    "http://localhost:4173",
    "http://192.168.43.127:5173",
    process.env.FRONTEND_URL,
  ].filter((origin): origin is string => Boolean(origin)),
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};
app.use(cors(corsOptions));
app.use(cookieParser());

app.use("/api/auth/{*any}", toNodeHandler(auth));

// routes
app.get("/", (req, res) => {
  res.send("Hello, World! API is working 🎉");
});

app.use(async (req, res, next) => {
  console.log("IP:", req.ip);
  console.log("Remote Address:", req.socket.remoteAddress);

  console.log(
    await auth.api
      .getSession({
        headers: fromNodeHeaders(req.headers),
      })
      ?.then((session) => session?.session),
  );

  next();
});
// app.use(express.json());

app.use("/api/me", express.json(), isAuthenticatedMiddlewares, meRouter);

app.use("/api/courses", express.json(), courseRouter);

app.use("/api/enrollment", enrollmentRouter);

app.use("/api/stripe", paymentRouter);

export default app;
