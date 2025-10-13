import { Controller, Get, Post, Query, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import logger from "../logger.js";

@Controller("webhook")
export class WebhookController {
    @Get("facebook")
    verify(@Query("hub.mode") mode: string,
           @Query("hub.verify_token") token: string,
           @Query("hub.challenge") challenge: string,
           @Res() res: Response) {
        logger.info("facebook webhook VERIFY", { mode, token: token ? "***" : undefined, challenge });
        const expected = process.env.WEBHOOK_VERIFY_TOKEN || process.env.WEBHOOK_TOKEN;
        if (mode === "subscribe" && token === expected && typeof challenge === "string") {
            return res.status(200).send(challenge);
        }
        return res.sendStatus(403);
    }

    @Post("facebook")
    receive(@Req() req: Request, @Res() res: Response) {
        logger.info("facebook webhook EVENT", {
            url: req.url,
            query: req.query,
            body: req.body,
        });
        return res.status(200).send("EVENT_RECEIVED");
    }
}