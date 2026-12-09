import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware.js";
import prisma from "../config/prisma.js";
import { successResponse } from "../utils/api-response.js";

export const getProfile = async (
    req: AuthRequest,
    res: Response
) => {
    const user = await prisma.user.findUnique({
        where: {
            id: req.user!.userId
        },
        select: {
            id: true,
            name: true,
            email: true,
            createdAt: true
        }
    });

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }

    return successResponse(
        res,
        "Profile retrieved successfully",
        user
    );
};