/**
 * Aici adaptezi payload-ul Coolify la un mesaj WhatsApp.
 * Coolify trimite diverse chei în funcție de eveniment (deploy success/fail etc).
 * Păstrezi flexibil pentru viitoare formate.
 */

export type CoolifyPayload = {
    message?: string;
    buttons?: Array<{ text?: string; url?: string }>;
    // optional: poți include 'to', 'template_name' etc. dacă vrei dinamic
    to?: string;
    template_name?: string;
    template_lang?: string;
    template_params?: string[];
    template_url_button_suffixes?: Array<{ index: number; suffix: string }>;
    // orice alte câmpuri Coolify…
    [k: string]: any;
};

export function buildTextFromCoolify(p: CoolifyPayload): string {
    const base = p.message || "Coolify event";
    const extras: string[] = [];

    if (Array.isArray(p.buttons) && p.buttons.length) {
        extras.push(
            "",
            ...p.buttons
                .filter((b) => b.url)
                .map((b) => `• ${b.text || "Open"}: ${b.url}`)
        );
    }

    return [base, ...extras].join("\n");
}

export function resolveToNumber(
    p: CoolifyPayload,
    fallback: string
): string {
    return p.to || fallback;
}
