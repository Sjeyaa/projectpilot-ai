import "dotenv/config";
import prisma from "../src/config/prisma.js";

const email = "jeya@example.com";

async function makeAdmin() {
    try {
        const user = await prisma.user.update({
            where: { email },
            data: { role: "ADMIN" },
            select: {
                id: true,
                name: true,
                email: true,
                role: true
            }
        });

        console.log("Admin updated successfully:", user);
    } catch (error) {
        console.error("Could not update admin:", error);
    } finally {
        await prisma.$disconnect();
    }
}

makeAdmin();