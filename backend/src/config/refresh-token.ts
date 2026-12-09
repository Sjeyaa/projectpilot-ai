
import jwt from "jsonwebtoken";
import crypto from "crypto";

const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

if (!REFRESH_SECRET) {
    throw new Error("JWT_REFRESH_SECRET is missing");
}

export const generateRefreshToken = (userId: string) => {
    return jwt.sign(
        { userId },
        REFRESH_SECRET,
        { expiresIn: "7d" }
    );
};

export const verifyRefreshToken = (token: string) => {
    return jwt.verify(token, REFRESH_SECRET);
};

export const hashRefreshToken = (token: string) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};
