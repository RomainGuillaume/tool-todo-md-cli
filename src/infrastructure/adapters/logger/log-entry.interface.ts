import { LogLevel } from "./log-level.enum";

export interface ILogEntry {
	message: string;
	level: LogLevel;
	timestamp: Date;
	context?: Record<string, unknown>;
	error?: Error;
}
