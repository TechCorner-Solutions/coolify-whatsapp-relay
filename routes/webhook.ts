import { Router, Request, Response } from "express";
import logger from "../src/logger.js";

const router = Router();

// va deveni: /api/webhook/facebook
router.get("/facebook", (req: Request, res: Response) => {
    logger.info("facebook webhook VERIFY", {
        url: req.url,
        query: req.query,
    });

    // Conform Meta Webhooks verification
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    const expectedToken = process.env.WEBHOOK_VERIFY_TOKEN || process.env.WEBHOOK_TOKEN;

    if (mode === "subscribe" && token === expectedToken && typeof challenge === "string") {
        return res.status(200).send(challenge);
    }

    return res.sendStatus(403);
});

// ... existing code ...
router.post("/facebook", (req: Request, res: Response) => {
    logger.info("facebook webhook EVENT", {
        url: req.url,
        query: req.query,
        body: req.body,
    });
    // Meta cere 200 rapid pentru a considera livrarea reușită
    res.status(200).send("EVENT_RECEIVED");
});

export default router;