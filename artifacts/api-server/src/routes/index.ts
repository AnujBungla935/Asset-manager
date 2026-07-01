import { Router, type IRouter } from "express";
import healthRouter from "./health";
import jobsRouter from "./jobs";
import categoriesRouter from "./categories";
import resumesRouter from "./resumes";
import authRouter from "./auth";
import usersRouter from "./users";
import newsletterRouter from "./newsletter";
import adminRouter from "./admin";
import staticPagesRouter from "./static-pages";

const router: IRouter = Router();

router.use(healthRouter);
router.use(staticPagesRouter);
router.use("/jobs", jobsRouter);
router.use("/categories", categoriesRouter);
router.use("/resumes", resumesRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/newsletter", newsletterRouter);
router.use("/admin", adminRouter);

export default router;
