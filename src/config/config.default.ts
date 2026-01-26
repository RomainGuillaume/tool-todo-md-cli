import { resolve } from "path";
import { handlers } from "log";
import { Logger } from "../infrastructure/adapters/logger/logger.ts";
import type { Config } from "./config.type.ts";

export const defaultConfig: Config = {
	database: {
		connection: {
			filename: resolve("./exemples/datas.db"),
		},
		migrations: {
			directory: resolve("./src/infrastructure/databases/sqlite/migrations"),
		},
	},
	logger: {
		handlers: {
			console: new handlers.ConsoleHandler("DEBUG", {
				formatter: Logger.getDefaultFormatter(),
			}),
			file: new handlers.RotatingFileHandler("WARNING", {
				filename: resolve("./exemples/logs/errors.log"),
				maxBytes: 10 * 1024 * 1024, // 10MB
				maxBackupCount: 5,
				formatter: Logger.getDefaultFormatter(),
			}),
		},
		loggers: {
			default: {
				level: "DEBUG",
				handlers: ["console"],
			},
			useCases: {
				level: "INFO",
				handlers: ["console"],
			},
			repositories: {
				level: "DEBUG",
				handlers: ["console"],
			},
			http: {
				level: "INFO",
				handlers: ["console", "file"],
			},
			error: {
				level: "ERROR",
				handlers: ["console", "file"],
			},
		},
	},
};
