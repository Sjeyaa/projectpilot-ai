
import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";
import { RegisterInput } from "../validators/auth.validator.js";
import { generateAccessToken } from "../config/jwt.js";
import { createRefreshSession } from "./session.service.js";
import {
    createEmailVerification
} from "./email-verification.service.js";


export const registerUser = async (data: RegisterInput) => {
    const existingUser = await prisma.user.findUnique({
        where: {
            email: data.email
        }
    });

    if (existingUser) {
        const error = new Error(
            "Email is already registered"
        ) as Error & { statusCode?: number };

        error.statusCode = 409;
        throw error;
    }

    // 1. Hash password
    const passwordHash = await bcrypt.hash(data.password, 12);

    // 2. Create user
    const user = await prisma.user.create({
        data: {
            name: data.name,
            email: data.email,
            passwordHash
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            emailVerified: true,
            createdAt: true
        }
    });

    // 3. Generate OTP and send verification email
    await createEmailVerification(user.id, user.email);

    // 4. Return user information
    return user;
};



export const loginUser = async (
    email: string,
    password: string
) => {
    // 1. Find user by email
    const user = await prisma.user.findUnique({
        where: { email }
    });

    // Use the same error for unknown email and wrong password
    if (!user) {
        const error = new Error("Invalid email or password") as Error & {
            statusCode?: number;
        };
        error.statusCode = 401;
        throw error;
    }

    if (!user.emailVerified) {
        const error = new Error(
            "Please verify your email before logging in"
        ) as Error & { statusCode?: number };

        error.statusCode = 403;
        throw error;
    }

    // 2. Compare entered password with stored hash
    const isPasswordValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        const error = new Error("Invalid email or password") as Error & {
            statusCode?: number;
        };
        error.statusCode = 401;
        throw error;
    }

    // 3. Generate access token
    const accessToken = generateAccessToken(user.id);

    const refreshToken = await createRefreshSession(user.id);

    // 4. Return safe user data and token
    return {
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    };
};

