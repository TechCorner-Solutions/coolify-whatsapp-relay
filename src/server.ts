import express, { Request, Response } from "express";
import dotenv from "dotenv";
import crypto from "crypto";
import axios from "axios";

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
            console.warn("Semnătură invalidă");
            return res.sendStatus(401);
        }
    }

    // răspundem imediat către Meta
    res.sendStatus(200);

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

                console.log("Mesaj primit de la", from, ":", text);

                // exemplu: eco-reply
                if (text) {
                    sendText(from, `Am primit: ${text}`).catch((e) =>
                        console.error("Eroare la trimitere raspuns:", e?.response?.data || e)
                    );
                }
            }
        }
    } catch (e) {
        console.error("Eroare procesare webhook:", e);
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
