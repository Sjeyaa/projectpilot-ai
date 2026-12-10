import "dotenv/config";
import emailTransporter from "../config/email.js";

const testEmail = async () => {
    try {
        await emailTransporter.verify();

        console.log("SMTP connection successful!");
    } catch (error) {
        console.error("SMTP connection failed:", error);
    } finally {
        emailTransporter.close();
    }
};

testEmail();