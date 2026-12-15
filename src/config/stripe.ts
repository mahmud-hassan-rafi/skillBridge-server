// ensure dotenv has run even if stripe.js is imported early
import dotenv from "dotenv";
dotenv.config();

import Stripe from "stripe";
import { getRequiredEnv } from "./env.js";

export const stripe = new Stripe(getRequiredEnv("STRIPE_SECRET_KEY"));
