import emailTransporter from "../config/email.js";

export const sendVerificationEmail = async (
    email: string,
    otp: string,
    verificationLink: string
) => {
    await emailTransporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: "Verify your ProjectPilot AI account",

        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                <h2>Welcome to ProjectPilot AI!</h2>

                <p>Thank you for registering.</p>

                <p>Your email verification OTP is:</p>

                <h1 style="letter-spacing: 8px;">
                    ${otp}
                </h1>

                <p>This OTP expires in 10 minutes.</p>

                <hr />

                <p>You can also verify your email using this link:</p>

                <a href="${verificationLink}">
                    Verify Email Address
                </a>

                <p>If you did not create this account, please ignore this email.</p>
            </div>
        `
    });
};