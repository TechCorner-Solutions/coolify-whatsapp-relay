import { Request, Response, NextFunction } from "express";
import logger from "../logger.js";

export function verifyToken(req: Request, res: Response, next: NextFunction) {
    logger.info("Verifying token", {
        headers: req.headers,
        query: req.query,
        params: req.params,
        body: req.body,
    });
    const token = process.env.VERIFY_TOKEN;
    if (!token) {
        logger.error("VERIFY_TOKEN is not configured");
        return res.status(500).json({ error: "VERIFY_TOKEN is not configured" });
    }

    const queryToken =
        (req.query["hub.verify_token"] as string) ||
        (req.query.verify_token as string);

    logger.info("Verifying token", { tokens: {queryToken, token} });

    if (queryToken !== token) {
        logger.error("Unauthorized access attempt", {
            token,
            queryToken,
        });
        return res.status(401).json({ error: "Unauthorized" });
    }

    next();
}