import axios from "axios";
const GRAPH_VERSION = "v20.0";

type RecipientType = "individual" | "group";

export async function sendWhatsAppText(opts: {
    accessToken: string;
    phoneNumberId: string;
    to: string;                  // phone sau group_id
    body: string;
    recipientType?: RecipientType; // <— nou
}) {
    const { accessToken, phoneNumberId, to, body, recipientType = "individual" } = opts;

    const url = `https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`;

    const payload: any = {
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { preview_url: true, body },
    };

    if (recipientType === "group") {
        payload.recipient_type = "group";
    }

    return axios.post(url, payload, {
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        timeout: 15000,
    });
}

export async function sendWhatsAppTemplate(opts: {
    accessToken: string;
    phoneNumberId: string;
    to: string;                   // phone sau group_id
    templateName: string;
    templateLang?: string;
    bodyParams?: string[];
    urlButtonSuffixes?: Array<{ index: number; suffix: string }>;
    recipientType?: RecipientType; // <— nou
}) {
    const {
        accessToken, phoneNumberId, to, templateName,
        templateLang = "en_US", bodyParams = [], urlButtonSuffixes = [],
        recipientType = "individual",
    } = opts;

    const url = `https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`;

    const components: any[] = [];
    if (bodyParams.length) {
        components.push({ type: "body", parameters: bodyParams.map((t) => ({ type: "text", text: t })) });
    }
    for (const btn of urlButtonSuffixes) {
        components.push({ type: "button", sub_type: "url", index: String(btn.index), parameters: [{ type: "text", text: btn.suffix }] });
    }

    const payload: any = {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: { name: templateName, language: { code: templateLang }, components },
    };

    if (recipientType === "group") {
        payload.recipient_type = "group";
    }

    return axios.post(url, payload, {
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        timeout: 15000,
    });
}