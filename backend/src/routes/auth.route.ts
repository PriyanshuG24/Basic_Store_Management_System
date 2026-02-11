import { Router } from "express";
import {
    loginUser,
    registerUser,
    updateUserPasssword,
    getMyProfile,
} from "../modules/auth/auth.service.js";
import { authenticate } from "../middleware/authMiddleware.js";
const authRouter = Router();

authRouter.post("/register", async (req, res, next) => {
    try {
        const user = await registerUser(req.body);
        res.status(201).json({
            message: "User registered successfully",
            user,
        });
    } catch (error) {
        next(error);
    }
});

authRouter.post("/login", async (req, res, next) => {
    try {
        const user = await loginUser(req.body);
        res.status(200).json({
            message: "User logged in successfully",
            data: user,
        });
    } catch (error) {
        next(error);
    }
});

authRouter.post("/logout", async (_req, res, next) => {
    try {
        res.status(200).json({
            message: "User logged out successfully",
        });
    } catch (error) {
        next(error);
    }
});

authRouter.patch("/update-password", authenticate, async (req, res, next) => {
    try {
        const { password, newPassword } = req.body;
        if (!req.user) {
            throw new Error("User not found");
        }
        const result = await updateUserPasssword({
            password,
            newPassword,
            email: req.user.email,
        });
        res.status(200).json({
            message: result.message,
        });
    } catch (error) {
        next(error);
    }
});
authRouter.get("/me", authenticate, async (req, res, next) => {
    try {
        if (!req.user) {
            throw new Error("User not found");
        }
        const user = await getMyProfile(req.user?.email);
        res.status(201).json({
            message: "User Profile Fetched Successfulyy!!",
            data: user,
        });
    } catch (error) {
        next(error);
    }
});

export default authRouter;
