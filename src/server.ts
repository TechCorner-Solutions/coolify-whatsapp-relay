import "dotenv/config";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { sendWhatsAppTemplate, sendWhatsAppText } from "./whatsapp.js";
import {
    buildTextFromCoolify,
    resolveToNumber,
    CoolifyPayload,
} from "./mapper.js";

const app = express();
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("combined"));

const PORT = Number(process.env.PORT || 8080);
const WEBHOOK_TOKEN = process.env.WEBHOOK_TOKEN!;
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN!;
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID!;
const WHATSAPP_TO_DEFAULT = process.env.WHATSAPP_TO_DEFAULT || "";
const DEFAULT_TEMPLATE_NAME = process.env.WHATSAPP_TEMPLATE_NAME || "";
const DEFAULT_TEMPLATE_LANG = process.env.WHATSAPP_TEMPLATE_LANG || "en_US";

// Securizare simplă: Authorization: Bearer <WEBHOOK_TOKEN>
app.use((req, res, next) => {
    const auth = req.headers.authorization || "";
    const expected = `Bearer ${WEBHOOK_TOKEN}`;
    if (!WEBHOOK_TOKEN || auth === expected) return next();
    return res.status(401).json({ error: "Unauthorized" });
});

// Healthcheck
app.get("/health", (_req, res) => {
    res.json({ ok: true });
});

// Webhook Coolify → WhatsApp
app.post("/webhook/coolify", async (req, res) => {
    const payload = (req.body || {}) as CoolifyPayload;

    try {
        const wantsGroup = payload.recipient_type === "group" || !!payload.group_id;
        const to = wantsGroup ? (payload.group_id as string) : resolveToNumber(payload, WHATSAPP_TO_DEFAULT);

        if (!to) {
            return res.status(400).json({ error: "Missing 'to' (phone) or 'group_id'." });
        }

        const recipientType = wantsGroup ? "group" : "individual";

        const templateName = payload.template_name || DEFAULT_TEMPLATE_NAME;
        if (templateName) {
            await sendWhatsAppTemplate({
                accessToken: WHATSAPP_ACCESS_TOKEN,
                phoneNumberId: WHATSAPP_PHONE_NUMBER_ID,
                to,
                templateName,
                templateLang: payload.template_lang || DEFAULT_TEMPLATE_LANG,
                bodyParams: payload.template_params || [],
                urlButtonSuffixes: payload.template_url_button_suffixes || [],
                recipientType,
            });
            return res.status(200).json({ ok: true, mode: "template", recipientType });
        }

        const text = buildTextFromCoolify(payload);
        await sendWhatsAppText({
            accessToken: WHATSAPP_ACCESS_TOKEN,
            phoneNumberId: WHATSAPP_PHONE_NUMBER_ID,
            to,
            body: text,
            recipientType,
        });

        return res.status(200).json({ ok: true, mode: "text", recipientType });
    } catch (e: any) {
        console.error("WhatsApp relay error:", e?.response?.data || e?.message || e);
        return res.status(502).json({ error: "Failed to deliver to WhatsApp", details: e?.response?.data || e?.message || String(e) });
    }
});

app.listen(PORT, () => {
    console.log(`Coolify → WhatsApp relay running on :${PORT}`);
});
