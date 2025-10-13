import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ExpressAdapter } from "@nestjs/platform-express";
import express from "express";
import { Module } from "@nestjs/common";
import {WebhookModule} from "./routes/webhook.module.js";

// Agregăm modulele Nest aici (deocamdată doar WebhookModule)
@Module({
    imports: [WebhookModule],
})
class RootModule {}

export async function createNestSubApp(parentExpress: express.Express, globalPrefix = "/api") {
    const adapter = new ExpressAdapter(parentExpress);
    const nestApp = await NestFactory.create(RootModule, adapter, { logger: false });
    nestApp.setGlobalPrefix(globalPrefix);
    await nestApp.init();
}