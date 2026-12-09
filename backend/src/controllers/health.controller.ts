
import { Request, Response } from "express";
import { successResponse } from "../utils/api-response.js";

export const healthCheck = (req: Request, res: Response) => {
    return successResponse(
        res,
        "ProjectPilot AI Backend is running!",
        {
            service: "Node.js API",
            status: "healthy"
        }
    );
};
