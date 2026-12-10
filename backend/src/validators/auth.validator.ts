
import { z } from "zod";

export const registerSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must contain at least 2 characters"),

    email: z
        .string()
        .trim()
        .email("Enter a valid email address")
        .transform((value) => value.toLowerCase()),

    password: z
        .string()
        .min(8, "Password must contain at least 8 characters")
});

export type RegisterInput = z.infer<typeof registerSchema>;


export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Enter a valid email address")
        .transform((value) => value.toLowerCase()),

    password: z
        .string()
        .min(1, "Password is required")
});

export const verifyEmailOtpSchema = z.object({
    email: z.string()
        .trim()
        .email("Enter a valid email address")
        .transform((value) => value.toLowerCase()),

    otp: z.string()
        .length(6, "OTP must contain exactly 6 digits")
        .regex(/^\d{6}$/, "OTP must contain only numbers")
});

export const resendOtpSchema = z.object({
    email: z.string()
        .trim()
        .email("Enter a valid email address")
        .transform((value) => value.toLowerCase())
});
