import { verifyAccessToken } from "../utils/authUtils.js";
import { JwtPayload } from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import asyncHandler from "express-async-handler";
import { UnauthorizedError } from "../lib/error.js";

export const authenticate = asyncHandler(
    async (req: Request, _res: Response, next: NextFunction) => {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new UnauthorizedError("Not authorized, no token provided");
        }

        const token = authHeader.split(" ")[1];

        try {
            const payload = (await verifyAccessToken(token)) as JwtPayload;
            if (!payload.email) {
                throw new UnauthorizedError("Invalid token payload");
            }
            req.user = {
                id: payload.id,
                email: payload.email,
                role: payload.role,
            };

            next();
        } catch (error) {
            throw new UnauthorizedError("Not authorized, invalid token");
        }
    },
);

export const authorizeRoles =
    (...allowedRoles: string[]) =>
    (req: Request, res: Response, next: NextFunction) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: "Forbidden" });
        }
        next();
    };
