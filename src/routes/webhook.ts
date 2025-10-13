import { Router, Request, Response } from "express";
import { verifyToken } from "../scripts/middleware.js";
import logger from "../logger.js";

const router = Router();

router
    .route("/facebook")
    // Verificare webhook (Meta) – răspunde cu hub.challenge dacă tokenul e valid
    .get(verifyToken, (req: Request, res: Response) => {
        logger.info("Verifying webhook");
        const challenge =
            (req.query["hub.challenge"] as string) ||
            (req.query.challenge as string) ||
            "";
        if (challenge) {
            logger.info("Webhook verified");
            return res.status(200).send(challenge);
        }
        return res.status(200).send("OK");
    })
    // Recepție evenimente webhook
    .post(verifyToken, (_req: Request, res: Response) => {
        logger.info("Received webhook", {
            body: _req.body,
            headers: _req.headers,
            query: _req.query,
            params: _req.params,
        });
        return res.status(200).json({ received: true });
    });

export default router;