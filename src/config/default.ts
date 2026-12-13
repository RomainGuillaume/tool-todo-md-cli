import { resolve } from "node:path";
import type { Config } from "./type";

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
		level: "debug",
	} as unknown as Config["logger"],
};
