import Joi from "joi";
import type { Config } from "./config.type.ts";

export const configSchema: Joi.ObjectSchema<Config> = Joi.object({
	logger: Joi.any(),
	database: Joi.object({
		connection: Joi.object({ filename: Joi.string().required() }),
		migrations: Joi.object({ directory: Joi.string().required() }),
	}),
});
