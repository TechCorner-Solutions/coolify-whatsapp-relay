import express from "express";
import dotenv from "dotenv";
import logger from "./logger.js";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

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

// auto-mount routes din dist/routes => /api/<filename>/
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function mountRoutes() {
    const routesDir = path.join(__dirname, "routes");
    if (!fs.existsSync(routesDir)) return;

    const entries = fs.readdirSync(routesDir, { withFileTypes: true });
    for (const entry of entries) {
        if (!entry.isFile()) continue;
        const ext = path.extname(entry.name);
        if (ext !== ".js" && ext !== ".mjs") continue; // după build TS
        const base = entry.name.slice(0, -ext.length);
        const filePath = path.join(routesDir, entry.name);
        const fileUrl = pathToFileURL(filePath).href;

        try {
            const mod = await import(fileUrl);
            const router = mod.default;
            if (!router) {
                logger.warn("route_missing_default_export", { file: entry.name });
                continue;
            }
            const mountPath = `/api/${base}`;
            app.use(mountPath, router);
            logger.info("route_mounted", { mountPath, file: entry.name });
        } catch (e) {
            logger.error("route_mount_failed", { file: entry.name, error: (e as any)?.message || String(e) });
        }
    }
}

await mountRoutes();

app.get("/", (_req, res) => res.send("OK"));
app.listen(PORT, () => logger.info(`WABA webhook on :${PORT}`));