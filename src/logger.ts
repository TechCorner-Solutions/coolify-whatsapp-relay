import axios from "axios";

const LOKI_URL = process.env.LOKI_URL; // ex: http://loki:3100/loki/api/v1/push
const LOKI_USER = process.env.LOKI_USER;
const LOKI_PASS = process.env.LOKI_PASS;

let DEFAULT_LABELS: Record<string, string> = { app: "whatsapp-webhook" };
try {
    if (process.env.LOKI_LABELS) {
        const parsed = JSON.parse(process.env.LOKI_LABELS);
        if (parsed && typeof parsed === "object") {
            DEFAULT_LABELS = { ...DEFAULT_LABELS, ...parsed };
        }
    }
} catch {
    // invalid JSON, keep defaults
}

type LokiStream = {
    stream: Record<string, string>;
    values: [string, string][];
};

function nowNs(): string {
    return (BigInt(Date.now()) * 1_000_000n).toString();
}

async function pushToLoki(lines: string[], labels?: Record<string, string>) {
    if (!LOKI_URL || lines.length === 0) return;

    const stream: LokiStream = {
        stream: { ...DEFAULT_LABELS, ...(labels || {}) },
        values: lines.map((l) => [nowNs(), l]),
    };

    try {
        await axios.post(
            LOKI_URL,
            { streams: [stream] },
            {
                headers: { "Content-Type": "application/json" },
                auth: LOKI_USER && LOKI_PASS ? { username: LOKI_USER, password: LOKI_PASS } : undefined,
                timeout: 5000,
            }
        );
    } catch (e: any) {
        // don't throw; logger must be non-blocking
        // optionally console.warn to local logs
        // console.warn("Loki push failed:", e?.response?.status, e?.response?.data || e?.message || e);
    }
}

function line(level: "info" | "error" | "warn" | "debug", msg: string, extra?: unknown) {
    const payload: Record<string, unknown> = {
        level,
        msg,
        time: new Date().toISOString(),
    };
    if (extra !== undefined) payload.extra = extra;
    return JSON.stringify(payload);
}

export const lokiLogger = {
    info: (msg: string, extra?: unknown, labels?: Record<string, string>) =>
        pushToLoki([line("info", msg, extra)], labels),
    warn: (msg: string, extra?: unknown, labels?: Record<string, string>) =>
        pushToLoki([line("warn", msg, extra)], labels),
    error: (msg: string, extra?: unknown, labels?: Record<string, string>) =>
        pushToLoki([line("error", msg, extra)], labels),
    debug: (msg: string, extra?: unknown, labels?: Record<string, string>) =>
        pushToLoki([line("debug", msg, extra)], labels),

    // batch helper if needed later
    batch: (entries: Array<{ level?: "info" | "error" | "warn" | "debug"; msg: string; extra?: unknown }>, labels?: Record<string, string>) => {
        const lines = entries.map(e => line(e.level || "info", e.msg, e.extra));
        return pushToLoki(lines, labels);
    }
};