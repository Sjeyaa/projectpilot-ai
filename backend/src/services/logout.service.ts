import prisma from "../config/prisma.js";
import {
    hashRefreshToken
} from "../config/refresh-token.js";
import {
    blacklistAccessToken
} from "./token-blacklist.service.js";

export const logoutUser = async (
    refreshToken: string | undefined,
    accessToken: string
) => {
    // 1. Revoke refresh-token session
    if (refreshToken) {
        const tokenHash = hashRefreshToken(refreshToken);

        await prisma.refreshSession.updateMany({
            where: {
                tokenHash,
                revokedAt: null
            },
            data: {
                revokedAt: new Date()
            }
        });
    }

    // 2. Calculate remaining access-token lifetime
    const decoded = JSON.parse(
        Buffer.from(accessToken.split(".")[1], "base64url").toString()
    );

    const remainingSeconds = decoded.exp - Math.floor(Date.now() / 1000);

    // 3. Blacklist access token in Redis
    if (remainingSeconds > 0) {
        await blacklistAccessToken(accessToken, remainingSeconds);
    }
};