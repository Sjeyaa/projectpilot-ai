import { Router } from "express";
import { databaseCheck } from "../controllers/database.controller.js";

const router = Router();

router.get("/check", databaseCheck);

export default router;