import type { ObjectSchema as JoiObjectSchema } from "joi";
import { ConfigurationFailureException } from "../../core/errors/system/configuration/configuration-failure.exception.ts";
import { load } from "dotenv";

/**
 *
 * @param config
 * @param schema
 * @returns
 */
export async function parseConfig<T>(config: unknown, schema: JoiObjectSchema<T>): Promise<T> {
	const { error, value: validated } = schema.validate(config, {
		abortEarly: false,
		convert: true,
	});

	if (error) {
		throw new ConfigurationFailureException(error.message);
	}

	await load({ export: true });

	return _deepForEachKey(validated) as T;
}

/**
 *
 * @param value
 * @param path
 * @returns
 */
function _deepForEachKey(value: unknown, path: string = ""): unknown {
	if (_isRecord(value)) {
		for (const key of Object.keys(value)) {
			if (key in value) {
				value[key] = _deepForEachKey(
					value[key],
					[path, key].filter((s: string): boolean => s !== "").join(".")
				);
			}
		}

		return value;
	} else if (!Array.isArray(value)) {
		const envKey: string = path.toUpperCase().replace(/\./gm, "_").trim();

		return envKey !== "" ? Deno.env.get(envKey) ?? value : value;
	} else {
		console.log("??", path, value);

		return value;
	}
}

/**
 *
 * @param value
 * @returns
 */
function _isRecord(value: unknown): value is Record<any, unknown> {
	return typeof value === "object" && value !== null;
}
