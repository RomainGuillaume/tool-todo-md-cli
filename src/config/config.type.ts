import type { LogConfig } from "log";

export type Config = {
	database: {
		connection: { filename: string };
		migrations: { directory: string };
	};
	logger: LogConfig;
};
