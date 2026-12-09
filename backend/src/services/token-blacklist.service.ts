import redis from "../config/redis.js";

export const blacklistAccessToken = async (
    token: string,
    expiresInSeconds: number
) => {
    await redis.set(
        `blacklist:${token}`,
        "revoked",
        "EX",
        expiresInSeconds
    );
};

export const isAccessTokenBlacklisted = async (
    token: string
) => {
    const result = await redis.exists(`blacklist:${token}`);

    return result === 1;
};