
import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import redis from "../config/redis.js";

interface RateLimitOptions {
    name: string;
    maxRequests: number;
    windowSeconds: number;
    keyGenerator?: (req: Request) => string;
}

const INCREMENT_SCRIPT = `
    local count = redis.call("INCR", KEYS[1])

    if count == 1 then
        redis.call("EXPIRE", KEYS[1], ARGV[1])
    end

    local ttl = redis.call("TTL", KEYS[1])

    return { count, ttl }
`;

export const createRateLimiter = ({
    name,
    maxRequests,
    windowSeconds,
    keyGenerator
}: RateLimitOptions) => {

    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const identifier = keyGenerator
                ? keyGenerator(req)
                : req.ip || req.socket.remoteAddress || "unknown";

            // Hash identifiers before storing them in Redis
            const hashedIdentifier = crypto
                .createHash("sha256")
                .update(identifier)
                .digest("hex");

            const redisKey = `rate-limit:${name}:${hashedIdentifier}`;

            // Increment counter and set expiry atomically
            const result = await redis.eval(
                INCREMENT_SCRIPT,
                1,
                redisKey,
                windowSeconds
            ) as number[];

            const currentCount = Number(result[0]);
            const ttl = Number(result[1]);

            const remaining = Math.max(
                0,
                maxRequests - currentCount
            );

            res.setHeader("RateLimit-Limit", maxRequests);
            res.setHeader("RateLimit-Remaining", remaining);

            if (currentCount > maxRequests) {
                res.setHeader(
                    "Retry-After",
                    Math.max(1, ttl)
                );

                return res.status(429).json({
                    success: false,
                    message: "Too many requests. Please try again later."
                });
            }

            next();

        } catch (error) {
            console.error("Rate limiter error:", error);

            // Fail closed if Redis is unavailable
            return res.status(503).json({
                success: false,
                message: "Authentication service is temporarily unavailable"
            });
        }
    };
};
