import { createPaymentIntentService } from "../services/payment.service.js";
import type { RequestHandler } from "express";
import { getErrorMessage } from "../utils/errors.js";

export const createPaymentIntent: RequestHandler = async (req, res) => {
  try {
    const { courseId, price } = req.body;
    const user = req.user; // Get from authenticated request
    console.log(courseId);
    const data = await createPaymentIntentService(
      courseId,
      price,
      user.id.toString(),
    );

    res.status(200).json(data);
  } catch (error) {
    console.error("Payment Intent Error:", error);
    res.status(500).json({ error: getErrorMessage(error) });
  }
};
