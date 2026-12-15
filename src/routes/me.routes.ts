import express from "express";
import { enrollementsController } from "../controllers/me.controller.js";
import { body } from "express-validator";

const router = express.Router();

router.get("/enrollments", enrollementsController);
router.route("/profile");

export default router;
