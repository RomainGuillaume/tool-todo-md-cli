import { resolve } from "node:path";
import type { Config } from "./type";
import { DbClientType } from "../core/ports/database/db-client-type.enum.js";

export const defaultConfig: Config = {
	database: {
		client: DbClientType.Sqlite,
		connection: {
			filename: resolve("./exemples/datas.db"),
		},
		migrations: {
			directory: resolve("./src/infrastructure/databases/sqlite/migrations"),
		},
	},
	logger: {
		level: "debug",
	} as unknown as Config["logger"],
};
