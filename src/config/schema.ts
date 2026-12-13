import { z } from "zod";
import { DbClientType } from "../core/ports/database/db-client-type.enum.js";

const sqliteConnection = z.object({
	filename: z.string().min(1),
});

const postgresConnection = z.object({
	host: z.string().min(1),
	port: z.number().int().positive().default(5432),
	user: z.string().min(1),
	password: z.string().min(1),
	database: z.string().min(1),
});

export const configSchema = z.object({
	logger: z.any(),
	database: z.object({
		client: z.nativeEnum(DbClientType).default(DbClientType.Sqlite),
		connection: z.union([sqliteConnection, postgresConnection]),
		migrations: z.object({
			directory: z.string().min(1),
		}),
	}),
});

export type ConfigSchema = z.infer<typeof configSchema>;
