
import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";
import { RegisterInput } from "../validators/auth.validator.js";
import { generateAccessToken } from "../config/jwt.js";
import { createRefreshSession } from "./session.service.js";

export const registerUser = async (data: RegisterInput) => {
    // Check whether the email already exists
    const existingUser = await prisma.user.findUnique({
        where: {
            email: data.email
        }
    });

    if (existingUser) {
        const error = new Error("Email is already registered") as Error & {
            statusCode?: number;
        };

        error.statusCode = 409;
        throw error;
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(data.password, 12);

    // Save the user in PostgreSQL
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
            createdAt: true
        }
    });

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

