import { z } from "zod";
import type { Config } from "./type";

export const configSchema = z.object({
	logger: z.any(),
	database: z.object({
		connection: z.object({
			filename: z.string(),
		}),
		migrations: z.object({
			directory: z.string(),
		}),
	}),
});
