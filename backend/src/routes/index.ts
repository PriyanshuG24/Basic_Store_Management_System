import { Router } from "express";
import authRouter from "./auth.route.js";
import adminRouter from "./admin.route.js";
import userRouter from "./user.route.js";
import storeRouter from "./store.route.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/admin", adminRouter);
apiRouter.use("/store", storeRouter);
apiRouter.use("/", userRouter);
