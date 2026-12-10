
import { Request, Response, NextFunction } from "express";
import { registerSchema } from "../validators/auth.validator.js";
import { registerUser } from "../services/auth.service.js";
import { loginSchema } from "../validators/auth.validator.js";
import { loginUser } from "../services/auth.service.js";
import { successResponse } from "../utils/api-response.js";
import { rotateRefreshSession } from "../services/session.service.js";
import { logoutUser } from "../services/logout.service.js";
import { AuthRequest } from "../middleware/auth.middleware.js";
import {
    verifyEmailOtp, resendEmailVerification, verifyEmailLink
} from "../services/email-verification.service.js";

import {
    verifyEmailOtpSchema
} from "../validators/auth.validator.js";

import {
    resendOtpSchema
} from "../validators/auth.validator.js";


export const register = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        // Validate request body
        const validation = registerSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        // Register user
        const user = await registerUser(validation.data);

        return successResponse(
            res,
            "User registered successfully",
            user,
            201
        );
    } catch (error) {
        next(error);
    }
};


export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        const result = await loginUser(
            validation.data.email,
            validation.data.password
        );

        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/api/auth",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return successResponse(
            res,
            "Login successful",
            {
                accessToken: result.accessToken,
                user: result.user
            }
        );
    } catch (error) {
        next(error);
    }
};


export const refresh = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const oldRefreshToken = req.cookies?.refreshToken;

        if (!oldRefreshToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token is missing"
            });
        }

        const result = await rotateRefreshSession(oldRefreshToken);

        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/api/auth",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return successResponse(
            res,
            "Token refreshed successfully",
            {
                accessToken: result.accessToken
            }
        );
    } catch (error) {
        next(error);
    }
};


export const logout = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization;
        const accessToken = authHeader?.split(" ")[1];
        const refreshToken = req.cookies?.refreshToken;

        if (!accessToken) {
            return res.status(401).json({
                success: false,
                message: "Access token is required"
            });
        }

        await logoutUser(refreshToken, accessToken);

        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/api/auth"
        });

        return successResponse(
            res,
            "Logged out successfully"
        );
    } catch (error) {
        next(error);
    }
};

export const verifyEmail = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const validation = verifyEmailOtpSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid input",
                errors: validation.error.flatten()
            });
        }

        const result = await verifyEmailOtp(
            validation.data.email,
            validation.data.otp
        );

        return successResponse(
            res,
            "Email verified successfully",
            result
        );

    } catch (error) {
        next(error);
    }
};

export const resendOtp = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const validation = resendOtpSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address"
            });
        }

        const result = await resendEmailVerification(
            validation.data.email
        );

        return successResponse(
            res,
            "Verification email sent",
            result
        );
    } catch (error) {
        next(error);
    }
};

export const verifyEmailByLink = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const token = req.query.token;

        if (typeof token !== "string" || token.length !== 64) {
            return res.status(400).json({
                success: false,
                message: "Invalid verification token"
            });
        }

        const result = await verifyEmailLink(token);

        return successResponse(
            res,
            "Email verified successfully",
            result
        );
    } catch (error) {
        next(error);
    }
};