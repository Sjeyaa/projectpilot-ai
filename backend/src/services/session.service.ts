
import prisma from "../config/prisma.js";

import {
    generateRefreshToken,
    hashRefreshToken,
    verifyRefreshToken
} from "../config/refresh-token.js";

import { generateAccessToken } from "../config/jwt.js";

const REFRESH_TOKEN_LIFETIME = 7 * 24 * 60 * 60 * 1000;

export const createRefreshSession = async (
    userId: string,
    userAgent?: string,
    ipAddress?: string
) => {
    const refreshToken = generateRefreshToken(userId);

    const tokenHash = hashRefreshToken(refreshToken);

    await prisma.refreshSession.create({
        data: {
            userId,
            tokenHash,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_LIFETIME),
            userAgent,
            ipAddress
        }
    });

    return refreshToken;
};

export const rotateRefreshSession = async (
    oldRefreshToken: string
) => {
    // 1. Verify JWT signature and expiry
    let payload: any;

    try {
        payload = verifyRefreshToken(oldRefreshToken);
    } catch {
        const error = new Error(
            "Invalid or expired refresh token"
        ) as Error & { statusCode?: number };

        error.statusCode = 401;
        throw error;
    }

    // 2. Validate refresh token payload
    if (
        !payload ||
        typeof payload === "string" ||
        typeof payload.userId !== "string"
    ) {
        const error = new Error(
            "Invalid refresh token payload"
        ) as Error & { statusCode?: number };

        error.statusCode = 401;
        throw error;
    }

    const userId = payload.userId;

    // 3. Hash the old refresh token
    const oldTokenHash = hashRefreshToken(oldRefreshToken);

    // 4. Find its database session
    const session = await prisma.refreshSession.findUnique({
        where: {
            tokenHash: oldTokenHash
        }
    });

    if (!session || session.userId !== userId) {
        const error = new Error(
            "Refresh session is invalid"
        ) as Error & { statusCode?: number };

        error.statusCode = 401;
        throw error;
    }

    // 5. Detect refresh-token reuse
    if (session.revokedAt) {
        await prisma.refreshSession.updateMany({
            where: {
                userId: session.userId,
                revokedAt: null
            },
            data: {
                revokedAt: new Date()
            }
        });

        const error = new Error(
            "Refresh token reuse detected. Please login again."
        ) as Error & { statusCode?: number };

        error.statusCode = 401;
        throw error;
    }

    // 6. Check expiration
    if (session.expiresAt <= new Date()) {
        const error = new Error(
            "Refresh token expired"
        ) as Error & { statusCode?: number };

        error.statusCode = 401;
        throw error;
    }

    // 7. Generate replacement tokens
    const newRefreshToken = generateRefreshToken(userId);

    const newTokenHash = hashRefreshToken(newRefreshToken);

    const newAccessToken = generateAccessToken(userId);

    const expiresAt = new Date(
        Date.now() + REFRESH_TOKEN_LIFETIME
    );

    // 8. Atomically revoke old session and create new session
    await prisma.$transaction(async (tx) => {

        const revoked = await tx.refreshSession.updateMany({
            where: {
                id: session.id,
                tokenHash: oldTokenHash,
                revokedAt: null,
                expiresAt: {
                    gt: new Date()
                }
            },
            data: {
                revokedAt: new Date()
            }
        });

        if (revoked.count !== 1) {
            const error = new Error(
                "Refresh token has already been used"
            ) as Error & { statusCode?: number };

            error.statusCode = 401;
            throw error;
        }

        await tx.refreshSession.create({
            data: {
                userId,
                tokenHash: newTokenHash,
                expiresAt,
                userAgent: session.userAgent,
                ipAddress: session.ipAddress
            }
        });
    });

    // 9. Return new tokens
    return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
    };
};
