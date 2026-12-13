import pino, { type Logger as BaseLogger } from "pino";
import { LogLevel } from "./log-level.enum";
import type { ILogEntry } from "./log-entry.interface";
import type { ILoggerPort } from "../../../core/ports/logger/logger-port.interface.js";

export type LoggerFnCallable<T> = (msg: T | (() => T), ...args: unknown[]) => T | undefined;

type PinoLogLevel = "debug" | "info" | "warn" | "error" | "fatal" | "trace";

const LEVEL_MAP: Record<LogLevel, PinoLogLevel> = {
	[LogLevel.DEBUG]: "debug",
	[LogLevel.INFO]: "info",
	[LogLevel.WARN]: "warn",
	[LogLevel.ERROR]: "error",
	[LogLevel.CRITICAL]: "fatal",
};

export class Logger implements ILoggerPort {
	private logger: BaseLogger;
	private baseContext: Record<string, unknown>;

	public constructor(public readonly loggerName: string = "default", baseContext: Record<string, unknown> = {}) {
		this.logger = pino({ name: loggerName, level: LogLevel.DEBUG });
		this.baseContext = baseContext;
	}

	public debug(message: string, context?: Record<string, unknown>): void {
		this.log(LogLevel.DEBUG, message, undefined, context);
	}

	public info(message: string, context?: Record<string, unknown>): void {
		this.log(LogLevel.INFO, message, undefined, context);
	}

	public warn(message: string, context?: Record<string, unknown>): void {
		this.log(LogLevel.WARN, message, undefined, context);
	}

	public error(message: string, error?: Error, context?: Record<string, unknown>): void {
		this.log(LogLevel.ERROR, message, error, context);
	}

	public critical(message: string, error?: Error, context?: Record<string, unknown>): void {
		this.log(LogLevel.CRITICAL, message, error, context);
	}

	public withContext(context: Record<string, unknown>): ILoggerPort {
		return new Logger(this.loggerName, { ...this.baseContext, ...context });
	}

	private log(level: LogLevel, message: string, error?: Error, context?: Record<string, unknown>): void {
		const fullContext = { ...this.baseContext, ...context };
		const entry: ILogEntry = {
			message,
			level,
			timestamp: new Date(),
			context: Object.keys(fullContext).length > 0 ? fullContext : undefined,
			error,
		};

		const pinoLevel = LEVEL_MAP[level];
		const logMethod = this.logger[pinoLevel as keyof BaseLogger] as LoggerFnCallable<string>;

		const msg = error
			? `${message}\nerror: ${error.message}\ncontext: ${JSON.stringify(context ?? {})}`
			: `${message}${context ? "\ncontext: " + JSON.stringify(context) : ""}`;

		logMethod.call(this.logger, msg);
	}

	public static initialize(config: unknown): void {
		// Pino is initialized per instance; kept for API compatibility
	}
}
