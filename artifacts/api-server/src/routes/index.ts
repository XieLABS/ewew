import { Router, type IRouter } from "express";
import healthRouter from "./health";
import pagesRouter from "./pages";
import elementsRouter from "./elements";
import singleElementRouter from "./singleElement";
import publicRouter from "./public";
import usersRouter from "./users";
import uploadsRouter from "./uploads";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/pages", pagesRouter);
router.use("/pages", elementsRouter);
router.use("/elements", singleElementRouter);
router.use("/p", publicRouter);
router.use("/users", usersRouter);
router.use("/uploads", uploadsRouter);

export default router;
