import type { Schema, ValidationResult } from "joi";

/**
 *
 * @param schema
 * @param value
 */
export function schemaValidator<T>(schema: Schema, value: unknown): T {
	const response: ValidationResult<T> = schema.validate(value);

	if ("error" in response && response.error) {
		throw new Error(response.error.message);
	}

	return response.value;
}
