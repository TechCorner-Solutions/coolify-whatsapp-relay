import express, { Request, Response } from "express";
import dotenv from "dotenv";
import crypto from "crypto";
import axios from "axios";
import { lokiLogger } from "./logger";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN!;
const WABA_TOKEN = process.env.WABA_TOKEN!;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID!;
const APP_SECRET = process.env.APP_SECRET; // opțional

// păstrăm raw body pt. validarea semnăturii
app.use(
    express.json({
        verify: (req: any, _res, buf) => {
            req.rawBody = buf;
        },
    })
);

// --- GET /webhook -> verificare (hub.challenge)
app.get("/webhook", (req: Request, res: Response) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode === "subscribe" && token === VERIFY_TOKEN) {
        return res.status(200).send(challenge);
    }
    return res.sendStatus(403);
});

// --- POST /webhook -> primire evenimente
app.post("/webhook", (req: any, res: Response) => {
    // (opțional) validăm semnătura X-Hub-Signature-256
    if (APP_SECRET) {
        const signature = req.get("x-hub-signature-256") || "";
        const expected =
            "sha256=" +
            crypto.createHmac("sha256", APP_SECRET).update(req.rawBody).digest("hex");
        if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
            lokiLogger.warn("invalid_signature", { path: "/webhook" }, { route: "/webhook" });
            return res.sendStatus(401);
        }
    }

    // răspundem imediat către Meta
    res.sendStatus(200);
    lokiLogger.info("webhook_received", { headers: req.headers, body: req.body }, { route: "/webhook" }).catch(() => {});

    // logica ta: extragem mesaje și răspundem/route-uim mai departe
    try {
        const entry = req.body?.entry?.[0];
        const change = entry?.changes?.[0];
        const value = change?.value;

        const messages = value?.messages;
        if (Array.isArray(messages)) {
            for (const msg of messages) {
                const from = msg.from; // wa_id al expeditorului
                const text = msg.text?.body || "";

                lokiLogger.info("message_in", { from, text, msg_type: msg.type }, { event: "message_in" }).catch(() => {});

                // // exemplu: eco-reply
                // if (text) {
                //     sendText(from, `Am primit: ${text}`)
                //         .then(() => {
                //             lokiLogger.info("message_out_ok", { to: from, text }, { event: "message_out" }).catch(() => {});
                //         })
                //         .catch((e) => {
                //             console.error("Eroare la trimitere raspuns:", e?.response?.data || e);
                //             lokiLogger.error(
                //                 "message_out_fail",
                //                 { to: from, error: e?.response?.data || e?.message || String(e) },
                //                 { event: "message_out" }
                //             ).catch(() => {});
                //         });
                // }
            }
        }
    } catch (e) {
        lokiLogger.error("webhook_processing_failed", { error: (e as any)?.message || String(e) }, { event: "webhook_processing_failed" }).catch(() => {});
    }
});

// Helper: trimite text prin Graph API
async function sendText(to: string, message: string) {
    const url = `https://graph.facebook.com/v20.0/${PHONE_NUMBER_ID}/messages`;
    await axios.post(
        url,
        {
            messaging_product: "whatsapp",
            to,
            type: "text",
            text: { body: message, preview_url: false },
        },
        {
            headers: {
                Authorization: `Bearer ${WABA_TOKEN}`,
                "Content-Type": "application/json",
            },
            timeout: 15000,
        }
    );
}

app.get("/", (_req, res) => res.send("OK"));
app.listen(PORT, () => console.log(`WABA webhook on http://0.0.0.0:${PORT}`));
