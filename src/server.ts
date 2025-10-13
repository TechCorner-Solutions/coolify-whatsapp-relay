import express from "express";
import dotenv from "dotenv";
import logger from "./logger.js";
import { createNestSubApp } from "./nest-app.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
    express.json({
        verify: (req: any, _res, buf) => {
            req.rawBody = buf;
        },
    })
);

await createNestSubApp(app, "/api");

app.get("/", (_req, res) => res.send("OK"));
app.listen(PORT, () => logger.info(`WABA webhook on :${PORT}`));