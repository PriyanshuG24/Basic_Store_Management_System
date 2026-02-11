import { Router } from "express";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import {
    getStoreByAdmin,
    getStoreRatingByAdmin,
} from "../modules/store/store.service.js";
import { BadRequestError, UnauthorizedError } from "../lib/error.js";
const storeRouter = Router();
storeRouter.use(authenticate);
storeRouter.use(authorizeRoles("store_owner"));

storeRouter.get("/get-all-stores", async (req, res, next) => {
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
        const store_owner_id = Number(req.user.id);
        const store = await getStoreByAdmin({
            store_owner_id,
            q,
            page,
            limit,
        });
        return res.status(200).json({
            message: "Store fetched successfully",
            stores: store,
        });
    } catch (error) {
        next(error);
    }
});

storeRouter.get("/get-store-rating/:id", async (req, res, next) => {
    try {
        const { id } = req.params;
        const store_id = Number(id);
        if (!store_id || isNaN(store_id) || store_id < 1) {
            throw new BadRequestError("Invalid store id");
        }
        if (!req.user) {
            throw new UnauthorizedError("Unauthorized");
        }
        const store_owner_id = Number(req.user.id);
        const ratings = await getStoreRatingByAdmin({
            store_owner_id,
            store_id,
        });
        return res.status(200).json({
            message: "Store ratings fetched successfully",
            ratings,
        });
    } catch (error) {
        next(error);
    }
});

export default storeRouter;
