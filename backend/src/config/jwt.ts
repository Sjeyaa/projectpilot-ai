
import jwt from "jsonwebtoken";

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;

if (!JWT_ACCESS_SECRET) {
    throw new Error("JWT_ACCESS_SECRET is missing from environment variables");
}

export const generateAccessToken = (userId: string) => {
    return jwt.sign(
        { userId },
        JWT_ACCESS_SECRET,
        { expiresIn: "15m" }
    );
};

export const verifyAccessToken = (token: string) => {
    return jwt.verify(token, JWT_ACCESS_SECRET);
};
