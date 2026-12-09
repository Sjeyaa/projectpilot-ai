import { Request, Response, NextFunction } from "express";
import { errorResponse } from "../utils/api-response.js";

export const notFoundHandler = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.originalUrl}`
    });
};


export const errorHandler = (
    error: Error & { statusCode?: number; code?: string },
    req: Request,
    res: Response,
    next: NextFunction
) => {
    console.error(error);

    // Prisma unique constraint violation
    if (error.code === "P2002") {
        return res.status(409).json({
            success: false,
            message: "Email is already registered"
        });
    }

    const statusCode = error.statusCode || 500;

    return errorResponse(
        res,
        statusCode === 500
            ? "Internal server error"
            : error.message,
        statusCode
    );
};
