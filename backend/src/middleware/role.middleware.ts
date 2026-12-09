
import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware.js";
import prisma from "../config/prisma.js";

export const authorizeRoles = (...allowedRoles: string[]) => {
  return async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      if (!req.user?.userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required"
        });
      }

      // Get the latest role from PostgreSQL
      const user = await prisma.user.findUnique({
        where: {
          id: req.user.userId
        },
        select: {
          role: true
        }
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "User not found"
        });
      }

      // Check whether the role is permitted
      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action"
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
