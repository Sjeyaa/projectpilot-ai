
import prisma from "../config/prisma.js";

export const checkDatabaseConnection = async () => {
    const totalUsers = await prisma.user.count();

    return {
        database: "PostgreSQL",
        connected: true,
        totalUsers
    };
};
