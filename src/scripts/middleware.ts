import { Request, Response, NextFunction } from "express";
import logger from "../logger.js";

export function verifyToken(req: Request, res: Response, next: NextFunction) {
    const token = process.env.VERIFY_TOKEN;
    logger.info("Verifying token", { token });
    if (!token) {
        logger.error("VERIFY_TOKEN is not configured");
        return res.status(500).json({ error: "VERIFY_TOKEN is not configured" });
    }

    const queryToken =
        (req.query["hub.verify_token"] as string) ||
        (req.query.verify_token as string);

    const provided = queryToken;

    if (provided !== token) {
        logger.error("Unauthorized access attempt", {
            provided,
            token,
            queryToken,
        });
        return res.status(401).json({ error: "Unauthorized" });
    }

    next();
}