import { stripe } from "../config/stripe.js";
import Course from "../modules/(student)/course/models/Course.model.js";
import { createEnrollmentService } from "../services/enrollment.service.js";
import { sendEmail } from "../utils/sendEmail.js";
import type { RequestHandler } from "express";
import { getRequiredEnv } from "../config/env.js";
import { getErrorMessage } from "../utils/errors.js";
import {
  EnrollmentEmailCourse,
  mailOptions,
} from "../utils/emails/paymentConfirmation.email.js";
import { auth } from "../lib/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { IUser } from "../types/express.js";
import { Types } from "mongoose";

export const stripeWebhook: RequestHandler = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  if (typeof sig !== "string") {
    return res
      .status(400)
      .send("Webhook Error: missing stripe-signature header");
  }

  let event;

  try {
    const body =
      typeof req.body === "string" ? req.body : req.body.toString("utf8");

    event = stripe.webhooks.constructEvent(
      body,
      sig,
      getRequiredEnv("STRIPE_WEBHOOK_SECRET"),
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${getErrorMessage(err)}`);
  }

  switch (event.type) {
    case "payment_intent.succeeded":
      const paymentIntent = event.data.object;

      try {
        const { courseId, userId, price } = paymentIntent.metadata;
        if (courseId && userId) {
          await createEnrollmentService(
            userId,
            courseId,
            price,
            paymentIntent.id,
          );
        } else {
          console.log("⚠️ Missing metadata: courseId or userId");
        }

        const user = await auth.api
          .getSession({
            headers: fromNodeHeaders(req.headers),
          })
          .then((session) => session?.user);

        const course = await Course.aggregate([
          {
            $match: {
              _id: new Types.ObjectId(courseId),
            },
          },
          {
            $lookup: {
              from: "users",
              as: "educatorDocs",
              let: {
                educatorId: "$educator",
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $eq: ["$id", "$$educatorId"],
                    },
                  },
                },
                {
                  $project: {
                    _id: 0,
                    name: 1,
                    firstname: 1,
                    lastname: 1,
                  },
                },
              ],
            },
          },
        ]);

        console.log(course);

        sendEmail(
          user?.email,
          "Course Enrollment Confirmation 🎉",
          mailOptions(
            user!,
            course[0] as EnrollmentEmailCourse | null,
            price,
            paymentIntent.id,
          ),
        );
      } catch (error) {
        console.log(getErrorMessage(error));
      }

      break;
  }

  res.json({ received: true });
};
