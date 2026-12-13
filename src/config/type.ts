import type { LoggerOptions } from "pino";

export type Config = {
	database: {
		connection: { filename: string };
		migrations: { directory: string };
	};
	logger: LoggerOptions;
};
