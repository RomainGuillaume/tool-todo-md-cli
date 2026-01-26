import type { LogLevel } from "./log-level.enum.ts";

export interface ILogEntry {
	message: string;
	level: LogLevel;
	timestamp: Date;
	context?: Record<string, unknown>;
	error?: Error;
}
