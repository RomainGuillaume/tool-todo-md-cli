export interface SanitizeOptions {
	maxLength?: number;
	case?: "lower" | "upper" | "preserve";
	separator?: string;
	allowUnderscores?: boolean;
}

/**
 *
 * @param input
 * @returns
 */
export function sanitizeString(input: string): string {
	if (!input || typeof input !== "string") {
		return "";
	}

	return input
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/[\s_]+/g, "-")
		.replace(/[^a-zA-Z0-9-]/g, "")
		.replace(/-+/g, "-")
		.replace(/^-+|-+$/g, "")
		.toLowerCase()
		.substring(0, 255);
}

/**
 *
 * @param input
 * @param options
 * @returns
 */
export function sanitizeStringAdvanced(input: string, options: SanitizeOptions = {}): string {
	const { maxLength = 255, case: caseOption = "lower", separator = "-", allowUnderscores = false } = options;

	if (!input || typeof input !== "string") {
		return "";
	}

	let sanitized = input
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(allowUnderscores ? /[\s]+/g : /[\s_]+/g, separator)
		.replace(
			new RegExp(`[^a-zA-Z0-9${allowUnderscores ? "_" : ""}${separator === "-" ? "\\-" : separator}]`, "g"),
			""
		)
		.replace(new RegExp(`${separator}+`, "g"), separator)
		.replace(new RegExp(`^${separator}+|${separator}+$`, "g"), "");

	switch (caseOption) {
		case "lower":
			sanitized = sanitized.toLowerCase();
			break;
		case "upper":
			sanitized = sanitized.toUpperCase();
			break;
	}

	return sanitized.substring(0, maxLength);
}
