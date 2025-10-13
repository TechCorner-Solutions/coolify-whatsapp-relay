import { Router, Request, Response } from "express";
import logger from "../src/logger.js";

const router = Router();

// va deveni: /api/webhook/facebook
router.get("/facebook", (_req: Request, res: Response) => {
    logger.info("facebook webhook", {
        url: _req.url,
        query: _req.query,
        body: _req.body,
    });
    res.send("ok facebook");
});

router.post("/facebook", (_req: Request, res: Response) => {
    logger.info("facebook webhook", {
        url: _req.url,
        query: _req.query,
        body: _req.body,
    });
    res.send("ok facebook");
})

export default router;