import type { ZodSchema } from "zod";
import { ConfigurationFailureException } from "../../core/errors/system/configuration/configuration-failure.exception.js";
import { config as dotenvConfig } from "dotenv";

export function parseConfig<T>(config: unknown, schema: ZodSchema<T>): T {
	const result = schema.safeParse(config);

	if (!result.success) {
		throw new ConfigurationFailureException(result.error.message);
	}

	dotenvConfig({ override: false });

	return _deepForEachKey(result.data) as T;
}

function _deepForEachKey(value: unknown, path: string = ""): unknown {
	if (_isRecord(value)) {
		for (const key of Object.keys(value)) {
			if (key in value) {
				(value as Record<string, unknown>)[key] = _deepForEachKey(
					(value as Record<string, unknown>)[key],
					[path, key].filter((s: string) => s !== "").join("."),
				);
			}
		}
		return value;
	} else if (!Array.isArray(value)) {
		const envKey = path.toUpperCase().replace(/\./g, "_").trim();
		const envValue = process.env[envKey];
		return envKey !== "" && envValue !== undefined ? envValue : value;
	} else {
		return value;
	}
}

function _isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}
