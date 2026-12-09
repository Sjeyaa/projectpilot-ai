
import { Request, Response, NextFunction } from "express";
import { checkDatabaseConnection } from "../services/database.service.js";
import { successResponse } from "../utils/api-response.js";

export const databaseCheck = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await checkDatabaseConnection();

        return successResponse(
            res,
            "PostgreSQL connected successfully!",
            result
        );
    } catch (error) {
        next(error);
    }
};
