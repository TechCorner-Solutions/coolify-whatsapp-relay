import winston from "winston";
import LokiTransport from "winston-loki";

const {
    LOKI_URL,
    LOKI_BASIC_AUTH,
    LOKI_USERNAME,
    LOKI_PASSWORD,
    NODE_ENV,
    APP_NAME,
} = process.env;

const commonLabels = {
    app: APP_NAME || "coolify-whatsapp-relay",
    env: NODE_ENV || "development",
};

const truncate = (str: unknown, max = 600) => {
    if (typeof str !== "string") return str as any;
    return str.length > max ? `${str.slice(0, max)}…[truncated]` : str;
};

const cleanMeta = (meta: any) => {
    if (!meta || typeof meta !== "object") return meta;

    const {
        stack,
        sql,
        sqlMessage,
        message,
        level,
        timestamp,
        ...rest
    } = meta;

    const cleaned: Record<string, unknown> = { ...rest };

    if (sqlMessage) cleaned.sqlMessage = truncate(sqlMessage, 400);
    if (sql) cleaned.sql = truncate(sql, 400);

    if (meta.code) cleaned.code = meta.code;
    if (meta.number !== undefined) cleaned.number = meta.number;
    if (meta.state !== undefined) cleaned.state = meta.state;
    if (meta.class !== undefined) cleaned.class = meta.class;
    if (meta.lineNumber !== undefined) cleaned.lineNumber = meta.lineNumber;
    if (meta.serverName) cleaned.serverName = meta.serverName;

    if (stack) cleaned.stack = truncate(String(stack).split("\n").slice(0, 2).join("\n"), 400);

    return cleaned;
};

const prettyConsoleFormat = winston.format.printf(({ level, message, timestamp, ...meta }) => {
    const cleaned = cleanMeta(meta);
    const metaStr = cleaned && Object.keys(cleaned).length ? ` ${JSON.stringify(cleaned)}` : "";
    return `${timestamp} [${level}]: ${message}${metaStr}`;
});

const baseFormat = winston.format.combine(
    winston.format.timestamp()
);

const consoleFormat = winston.format.combine(
    winston.format.timestamp(),
    winston.format.colorize(),
    prettyConsoleFormat
);

const transports: winston.transport[] = [
    new winston.transports.Console({
        level: NODE_ENV === "production" ? "info" : "debug",
        format: consoleFormat,
    }),
];

if (LOKI_URL) {
    transports.push(
        new LokiTransport({
            host: LOKI_URL,
            labels: commonLabels,
            json: true,
            gracefulShutdown: true,
            batching: true,
            interval: 5,
            timeout: 2000,
            format: winston.format.combine(
                baseFormat,
                winston.format((info) => {
                    const { message, ...meta } = info as any;
                    return {
                        ...info,
                        message,
                        ...cleanMeta(meta),
                    };
                })()
            ),
        })
    );
}

const logger = winston.createLogger({
    level: NODE_ENV === "production" ? "info" : "debug",
    defaultMeta: commonLabels,
    transports,
});

export default logger;