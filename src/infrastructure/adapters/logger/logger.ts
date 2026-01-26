import { type LogConfig, type Logger as BaseLogger, setup, getLogger, LogRecord, FormatterFunction } from "log";
import { LogLevel } from "./log-level.enum.ts";
import type { ILogEntry } from "./log-entry.interface.ts";
import type { ILoggerPort } from "../../../core/ports/logger/logger-port.interface.ts";

export type LoggerFnCallable<T> = <T>(msg: T | (() => T), ...args: unknown[]) => T | undefined;

/**
 * classLogger
 */
export class Logger implements ILoggerPort {
	private logger: BaseLogger;
	private baseContext: Record<string, unknown>;

	/**
	 *
	 * @param loggerName
	 * @param baseContext
	 */
	public constructor(public readonly loggerName: string = "default", baseContext: Record<string, unknown> = {}) {
		this.logger = getLogger(this.loggerName);
		this.baseContext = baseContext;
	}

	/**
	 *
	 * @param message
	 * @param context
	 */
	public debug(message: string, context?: Record<string, unknown>): void {
		this.log(LogLevel.DEBUG, message, undefined, context);
	}

	/**
	 *
	 * @param message
	 * @param context
	 */
	public info(message: string, context?: Record<string, unknown>): void {
		this.log(LogLevel.INFO, message, undefined, context);
	}

	/**
	 *
	 * @param message
	 * @param context
	 */
	public warn(message: string, context?: Record<string, unknown>): void {
		this.log(LogLevel.WARNING, message, undefined, context);
	}

	/**
	 *
	 * @param message
	 * @param context
	 */
	public error(message: string, error?: Error, context?: Record<string, unknown>): void {
		this.log(LogLevel.ERROR, message, error, context);
	}

	/**
	 *
	 * @param message
	 * @param context
	 */
	public critical(message: string, error?: Error, context?: Record<string, unknown>): void {
		this.log(LogLevel.CRITICAL, message, error, context);
	}

	/**
	 *
	 * @param message
	 * @param context
	 */
	public withContext(context: Record<string, unknown>): ILoggerPort {
		return new Logger(this.loggerName, { ...this.baseContext, ...context });
	}

	/**
	 *
	 * @param level
	 * @param message
	 * @param error
	 * @param context
	 */
	private log(level: LogLevel, message: string, error?: Error, context?: Record<string, unknown>): void {
		const fullContext = { ...this.baseContext, ...context },
			entry: ILogEntry = {
				message,
				level,
				timestamp: new Date(),
				context: Object.keys(fullContext).length > 0 ? fullContext : undefined,
				error,
			};

		const fn = this.logger[level.toLowerCase() as keyof BaseLogger] as LoggerFnCallable<string>;

		fn.call(this.logger, entry.message, entry);
	}

	/**
	 *
	 * @param config
	 */
	public static initialize(config: LogConfig): void {
		setup(config);
	}

	/**
	 *
	 * @param ctx
	 * @returns
	 */
	public static getTimestampFromLogRecord(ctx: LogRecord): string {
		return ctx.args[0] !== null &&
			typeof ctx.args[0] === "object" &&
			"timestamp" in ctx.args[0] &&
			typeof ctx.args[0].timestamp === "string"
			? ctx.args[0].timestamp
			: new Date().toISOString();
	}

	/**
	 *
	 * @param ctx
	 * @returns
	 */
	public static getErrorFromLogRecord(ctx: LogRecord): string {
		return ctx.args[0] !== null &&
			typeof ctx.args[0] === "object" &&
			"error" in ctx.args[0] &&
			ctx.args[0].error !== null &&
			ctx.args[0].error
			? `\nerror: ${
					typeof ctx.args[0].error === "object" && "message" in ctx.args[0].error
						? ctx.args[0].error.message
						: ctx.args[0].error
			  }`
			: "";
	}

	/**
	 *
	 * @param ctx
	 * @returns
	 */
	public static getContextFromLogRecord(ctx: LogRecord): string {
		return ctx.args[0] !== null &&
			typeof ctx.args[0] === "object" &&
			"context" in ctx.args[0] &&
			typeof ctx.args[0].context === "object" &&
			ctx.args[0].context !== null
			? `\ncontext: ${JSON.stringify(ctx.args[0].context)}`
			: "";
	}

	/**
	 *
	 * @returns
	 */
	public static getDefaultFormatter(): FormatterFunction {
		return (ctx: LogRecord): string =>
			`${Logger.getTimestampFromLogRecord(ctx)} [${ctx.levelName}] [${ctx.loggerName}] ${ctx.msg}` +
			Logger.getContextFromLogRecord(ctx) +
			Logger.getErrorFromLogRecord(ctx);
	}
}
