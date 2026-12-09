import { Router } from "express";
import { redisCheck } from "../controllers/redis.controller.js";

const router = Router();

router.get("/check", redisCheck);

export default router;