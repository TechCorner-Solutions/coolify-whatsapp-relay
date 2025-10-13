import { Router, Request, Response } from "express";
import { verifyToken } from "../scripts/middleware.js";
import logger from "../logger.js";

const router = Router();

router
    .route("/facebook")
    // Verificare webhook (Meta) – răspunde cu hub.challenge dacă tokenul e valid
    .get(verifyToken, (req: Request, res: Response) => {
        const challenge =
            (req.query["hub.challenge"] as string) ||
            (req.query.challenge as string) ||
            "";
        if (challenge) {
            return res.status(200).send(challenge);
        }
        return res.status(200).send("OK");
    })
    // Recepție evenimente webhook
    .post(verifyToken, (_req: Request, res: Response) => {
        return res.status(200).json({ received: true });
    });

router.route("/whatsapp").post(verifyToken, (_req: Request, res: Response) => {
    logger.info("WhatsApp webhook received", {
        body: _req.body,
        headers: _req.headers,
        query: _req.query,
        params: _req.params,
    });
    return res.status(200).json({ received: true });
})

export default router;