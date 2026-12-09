
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { verifyAccessToken } from "../config/jwt.js";
import { isAccessTokenBlacklisted } from "../services/token-blacklist.service.js";

export interface AuthRequest extends Request {
    user?: {
        userId: string;
    };
}

export const authenticate = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        // 1. Get Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access token is required"
            });
        }

        // 2. Extract token
        const token = authHeader.split(" ")[1];

        // Check whether token was revoked
        const isBlacklisted = await isAccessTokenBlacklisted(token);

        if (isBlacklisted) {
            return res.status(401).json({
                success: false,
                message: "Access token has been revoked"
            });
        }

        // 3. Verify token
        const decoded = verifyAccessToken(token);

        // 4. Validate decoded payload
        if (
            typeof decoded === "string" ||
            typeof decoded.userId !== "string"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid access token"
            });
        }

        // 5. Attach authenticated user to request
        req.user = {
            userId: decoded.userId
        };

        // 6. Continue to next middleware/controller
        next();

    } catch (error) {
        if (
            error instanceof jwt.TokenExpiredError
        ) {
            return res.status(401).json({
                success: false,
                message: "Access token expired"
            });
        }

        return res.status(401).json({
            success: false,
            message: "Invalid access token"
        });
    }
};
