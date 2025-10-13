import { Router } from "express";
import logger from "../src/logger.js";

const router = Router();

// va deveni: /api/webhook/facebook
router.get("/facebook", (req, res) => {
    logger.info("facebook webhook VERIFY", {
        url: req.url,
        query: req.query,
    });

    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    const expectedToken = process.env.WEBHOOK_VERIFY_TOKEN || process.env.WEBHOOK_TOKEN;

    if (mode === "subscribe" && token === expectedToken && typeof challenge === "string") {
        return res.status(200).send(challenge);
    }

    return res.sendStatus(403);
});

router.post("/facebook", (req, res) => {
    logger.info("facebook webhook EVENT", {
        url: req.url,
        query: req.query,
        body: req.body,
    });
    res.status(200).send("EVENT_RECEIVED");
});

export default router;