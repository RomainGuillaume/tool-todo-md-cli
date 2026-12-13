import type { LoggerOptions } from "pino";
import type { DbClientType } from "../core/ports/database/db-client-type.enum.js";

export type Config = {
	database: {
		client: DbClientType;
		connection: {
			// SQLite
			filename?: string;
			// PostgreSQL (futur)
			host?: string;
			port?: number;
			user?: string;
			password?: string;
			database?: string;
		};
		migrations: {
			directory: string;
		};
	};
	logger: LoggerOptions;
};
