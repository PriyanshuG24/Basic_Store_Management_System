import { Router } from "express";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import {
    getStoresForUserService,
    createRatingToStore,
    updateRatingToStore,
} from "../modules/user/user.service.js";
import { BadRequestError, UnauthorizedError } from "../lib/error.js";

const userRouter = Router();
userRouter.use(authenticate);
userRouter.use(authorizeRoles("user"));
userRouter.get("/stores", async (req, res, next) => {
    try {
        const q = typeof req.query.q === "string" ? req.query.q : undefined;
        const page =
            typeof req.query.page === "string"
                ? Number(req.query.page)
                : undefined;
        const limit =
            typeof req.query.limit === "string"
                ? Number(req.query.limit)
                : undefined;
        if (!req.user) {
            throw new UnauthorizedError("Unauthorized");
        }
        const stores = await getStoresForUserService({
            userId: req.user.id,
            q,
            page,
            limit,
        });
        return res.status(200).json({
            message: "Stores retrieved successfully",
            stores,
        });
    } catch (err) {
        next(err);
    }
});

userRouter.post("/stores/:storeId/ratings", async (req, res, next) => {
    try {
        const { storeId } = req.params;
        const rating = Number(req.body.rating);
        if (!req.user) {
            throw new Error("User not found");
        }
        if (rating < 1 || rating > 5) {
            throw new BadRequestError("Rating must be between 1 and 5");
        }
        const userId = req.user.id;
        const result = await createRatingToStore({
            storeId: Number(storeId),
            userId,
            rating,
        });
        res.status(201).json({
            message: "Rating created successfully",
            rating: result,
        });
    } catch (err) {
        next(err);
    }
});

userRouter.put("/stores/:storeId/ratings", async (req, res, next) => {
    try {
        const { storeId } = req.params;
        const rating = Number(req.body.rating);
        if (!req.user) {
            throw new Error("User not found");
        }
        if (rating < 1 || rating > 5) {
            throw new BadRequestError("Rating must be between 1 and 5");
        }
        const userId = req.user.id;
        const result = await updateRatingToStore({
            storeId: Number(storeId),
            userId,
            rating,
        });
        res.status(201).json({
            message: "Rating Updated successfully",
            rating: result,
        });
    } catch (err) {
        next(err);
    }
});

export default userRouter;
