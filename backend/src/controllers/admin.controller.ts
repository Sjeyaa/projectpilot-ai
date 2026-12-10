import { Request, Response } from "express";
import { successResponse } from "../utils/api-response.js";

export const adminDashboard = (
    req: Request,
    res: Response
) => {
    return successResponse(
        res,
        "Welcome to the Admin Dashboard",
        {
            access: "ADMIN",
            message: "You have administrative access"
        }
    );
};