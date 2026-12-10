import crypto from "crypto";
import prisma from "../config/prisma.js";

import {
    generateOtp,
    hashOtp
} from "../utils/otp.js";

import {
    sendVerificationEmail
} from "./email.service.js";

const OTP_EXPIRY_MINUTES = 10;

const createAuthError = (message: string, statusCode = 400) => {
    const error = new Error(message) as Error & {
        statusCode?: number;
    };

    error.statusCode = statusCode;
    return error;
};

export const createEmailVerification = async (
    userId: string,
    email: string
) => {
    // 1. Generate OTP
    const otp = generateOtp();

    // 2. Hash OTP
    const otpHash = hashOtp(otp);

    // 3. Generate verification link token
    const verificationToken = crypto.randomBytes(32).toString("hex");

    const verificationTokenHash = crypto
        .createHash("sha256")
        .update(verificationToken)
        .digest("hex");

    // 4. Set expiration
    const expiresAt = new Date(
        Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
    );

    // 5. Store OTP and verification token
    await prisma.emailOtp.create({
        data: {
            userId,
            otpHash,
            verificationTokenHash,
            expiresAt
        }
    });

    // 6. Build verification link
    const verificationLink =
        `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;

    // 7. Send email
    try {
        await sendVerificationEmail(
            email,
            otp,
            verificationLink
        );
    } catch (error) {
        // Remove unused verification record if email delivery fails
        await prisma.emailOtp.deleteMany({
            where: {
                verificationTokenHash
            }
        });

        throw error;
    }
};

export const verifyEmailOtp = async (
    email: string,
    otp: string
) => {
    // 1. Find user
    const user = await prisma.user.findUnique({
        where: { email }
    });

    if (!user) {
        throw createAuthError("Invalid email or OTP", 400);
    }

    if (user.emailVerified) {
        throw createAuthError("Email is already verified", 409);
    }

    // 2. Find latest OTP
    const verification = await prisma.emailOtp.findFirst({
        where: {
            userId: user.id,
            verifiedAt: null,
            expiresAt: {
                gt: new Date()
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });

    if (!verification) {
        throw createAuthError("OTP is invalid or expired", 400);
    }

    // 3. Compare OTP hashes
    const submittedOtpHash = hashOtp(otp);

    if (submittedOtpHash !== verification.otpHash) {
        throw createAuthError("Invalid email or OTP", 400);
    }

    // 4. Mark email verified and consume OTP
    await prisma.$transaction([
        prisma.user.update({
            where: { id: user.id },
            data: { emailVerified: true }
        }),

        prisma.emailOtp.update({
            where: { id: verification.id },
            data: { verifiedAt: new Date() }
        })
    ]);

    return {
        email: user.email,
        emailVerified: true
    };
};



export const resendEmailVerification = async (email: string) => {
    // 1. Find user
    const user = await prisma.user.findUnique({
        where: { email }
    });

    if (!user) {
        throw createAuthError("Unable to process verification request", 400);
    }

    if (user.emailVerified) {
        throw createAuthError("Email is already verified", 409);
    }

    // 2. Invalidate previous unused verification records
    await prisma.emailOtp.updateMany({
        where: {
            userId: user.id,
            verifiedAt: null
        },
        data: {
            verifiedAt: new Date()
        }
    });

    // 3. Generate and send a new OTP and verification link
    await createEmailVerification(user.id, user.email);

    return {
        email: user.email,
        message: "A new verification email has been sent"
    };
};


export const verifyEmailLink = async (token: string) => {
    // 1. Hash the received token
    const verificationTokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    // 2. Find matching verification record
    const verification = await prisma.emailOtp.findUnique({
        where: {
            verificationTokenHash
        }
    });

    if (
        !verification ||
        verification.verifiedAt ||
        verification.expiresAt <= new Date()
    ) {
        throw createAuthError("Verification link is invalid or expired", 400);
    }

    // 3. Mark email verified and consume verification record
    await prisma.$transaction([
        prisma.user.update({
            where: {
                id: verification.userId
            },
            data: {
                emailVerified: true
            }
        }),

        prisma.emailOtp.update({
            where: {
                id: verification.id
            },
            data: {
                verifiedAt: new Date()
            }
        })
    ]);

    return {
        emailVerified: true,
        message: "Email verified successfully"
    };
};
