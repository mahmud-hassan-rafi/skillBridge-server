import { stripe } from "../config/stripe.js";

export const createPaymentIntentService = async (
  courseId: string,
  price: number,
  userId: string,
) => {
  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(price * 100),
    currency: "usd",
    automatic_payment_methods: {
      enabled: true,
    },
    metadata: {
      courseId,
      userId: userId.toString(), // Added for webhook enrollment creation
      price,
    },
  });

  return {
    clientSecret: paymentIntent.client_secret,
  };
};
