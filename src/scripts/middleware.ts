import { Request, Response, NextFunction } from "express";
import logger from "../logger.js";

export function verifyToken(req: Request, res: Response, next: NextFunction) {
    // Permite accesul dacă user-agent este "facebookexternalua"
    const ua = req.header("user-agent") || "";
    if (ua.toLowerCase() === "facebookexternalua") {
        return next();
    }

    const token = process.env.VERIFY_TOKEN;

    if (!token) {
        logger.error("VERIFY_TOKEN is not configured");
        return res.status(500).json({ error: "VERIFY_TOKEN is not configured" });
    }

    // Acceptă fie Bearer în Authorization, fie query (?hub.verify_token=... / ?verify_token=...)
    const authHeader = req.header("authorization");
    const bearer =
        authHeader && authHeader.toLowerCase().startsWith("bearer ")
            ? authHeader.slice(7).trim()
            : undefined;

    const queryToken =
        (req.query["hub.verify_token"] as string) ||
        (req.query.verify_token as string);

    const provided = bearer || queryToken;

    if (provided !== token) {
        logger.error("Unauthorized access attempt", {
            provided,
            authHeader,
            queryToken,
            path: req.path,
            method: req.method,
            userAgent: ua,
            sender: {
                body: req.body,
                headers: req.headers,
                query: req.query,
                params: req.params,
            }
        });
        return res.status(401).json({ error: "Unauthorized" });
    }

    next();
}