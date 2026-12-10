import { Request } from "express";
import { createRateLimiter } from "../middleware/rate-limit.middleware.js";

const getEmailIdentifier = (req: Request) => {
    const email = String(req.body?.email || "")
        .trim()
        .toLowerCase();

    return email || req.ip || "unknown";
};

export const registerLimiter = createRateLimiter({
    name: "register",
    maxRequests: 5,
    windowSeconds: 15 * 60
});

export const loginLimiter = createRateLimiter({
    name: "login",
    maxRequests: 10,
    windowSeconds: 15 * 60
});

export const verifyOtpLimiter = createRateLimiter({
    name: "verify-otp",
    maxRequests: 5,
    windowSeconds: 10 * 60
});

export const resendOtpLimiter = createRateLimiter({
    name: "resend-otp",
    maxRequests: 3,
    windowSeconds: 15 * 60,
    keyGenerator: getEmailIdentifier
});

export const refreshLimiter = createRateLimiter({
    name: "refresh",
    maxRequests: 10,
    windowSeconds: 15 * 60
});

export const verifyLinkLimiter = createRateLimiter({
    name: "verify-link",
    maxRequests: 10,
    windowSeconds: 15 * 60
});