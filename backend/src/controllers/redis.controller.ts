
import { Request, Response, NextFunction } from "express";
import { checkRedisConnection } from "../services/redis.service.js";
import { successResponse } from "../utils/api-response.js";

export const redisCheck = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await checkRedisConnection();

        return successResponse(
            res,
            "Redis connected successfully!",
            result
        );
    } catch (error) {
        next(error);
    }
};
