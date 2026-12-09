
import redis from "../config/redis.js";

export const checkRedisConnection = async () => {
    await redis.set(
        "projectpilot:test",
        "Redis is working!",
        "EX",
        60
    );

    const result = await redis.get("projectpilot:test");

    return {
        redis: "Redis",
        connected: true,
        value: result
    };
};
