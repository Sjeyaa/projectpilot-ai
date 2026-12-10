
import { Router } from "express";
import { register , login , refresh, resendOtp, logout ,verifyEmail, verifyEmailByLink } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import {
    registerLimiter,
    loginLimiter,
    verifyOtpLimiter,
    resendOtpLimiter,
    refreshLimiter,
    verifyLinkLimiter
} from "../config/rate-limits.js";

const router = Router();

router.post("/register", registerLimiter, register);
router.post("/login", loginLimiter, login);
router.post("/verify-email", verifyOtpLimiter, verifyEmail);
router.post("/resend-otp", resendOtpLimiter, resendOtp);
router.get("/verify-email-link", verifyLinkLimiter, verifyEmailByLink);
router.post("/refresh", refreshLimiter, refresh);
router.post("/logout", authenticate, logout);

export default router;
