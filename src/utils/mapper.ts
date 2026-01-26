/**
 *
 * @param value
 * @returns
 */
export function toSnakeCase(value: string): string {
	return value
		.replace(/[\s\-_]+/g, " ")
		.replace(/([a-z])([A-Z])/g, "$1 $2")
		.replace(/([A-Z])([A-Z][a-z])/g, "$1 $2")
		.replace(/([a-zA-Z])(\d)/g, "$1 $2")
		.replace(/(\d)([a-zA-Z])/g, "$1 $2")
		.trim()
		.toLowerCase()
		.replace(/\s+/g, "_")
		.replace(/_+/g, "_")
		.replace(/^_|_$/g, "");
}
