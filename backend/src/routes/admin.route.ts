import { Router } from "express";
import { authorizeRoles, authenticate } from "../middleware/authMiddleware.js";
import {
    createUserByAdmin,
    createStoreByAdmin,
    getUserByAdmin,
    getStoreByAdmin,
    getsingleUserById,
    getAllDetails,
} from "../modules/admin/admin.service.js";
const adminRouter = Router();
adminRouter.use(authenticate);
adminRouter.use(authorizeRoles("admin"));

adminRouter.get("/dashboard", async (_req, res, next) => {
    try {
        const data = await getAllDetails();
        res.status(201).json({
            message: "Dashboard details fetched successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
});

adminRouter.post("/create-user", async (req, res, next) => {
    try {
        const result = await createUserByAdmin(req.body);
        res.status(201).json({
            message: "User created successfully",
            user: result,
        });
    } catch (error) {
        next(error);
    }
});

adminRouter.post("/create-store", async (req, res, next) => {
    try {
        const result = await createStoreByAdmin(req.body);
        res.status(201).json({
            message: "Store created successfully",
            store: result,
        });
    } catch (error) {
        next(error);
    }
});

adminRouter.get("/get-users", async (req, res, next) => {
    try {
        const email = req.user?.email;
        if (!email) {
            throw new Error("Unauthorized");
        }
        const result = await getUserByAdmin(email);
        res.status(200).json({
            message: "Users fetched successfully",
            users: result,
        });
    } catch (error) {
        next(error);
    }
});

adminRouter.get("/get-stores", async (req, res, next) => {
    try {
        const email = req.user?.email;
        if (!email) {
            throw new Error("Unauthorized");
        }
        const result = await getStoreByAdmin();
        res.status(200).json({
            message: "Stores fetched successfully",
            stores: result,
        });
    } catch (error) {
        next(error);
    }
});

adminRouter.get("/get-user/:id", async (req, res, next) => {
    try {
        const id = req.params.id;
        if (!id) {
            throw new Error("User id is required");
        }
        if (isNaN(Number(id)) || Number(id) < 0) {
            throw new Error("User id must be a number");
        }
        const result = await getsingleUserById(Number(id));
        res.status(200).json({
            message: "User fetched successfully",
            user: result,
        });
    } catch (error) {
        next(error);
    }
});
export default adminRouter;
