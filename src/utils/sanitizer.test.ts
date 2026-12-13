import { describe, it, expect } from "vitest";
import { sanitizeString, sanitizeStringAdvanced } from "./sanitizer";

describe("sanitizeString", () => {
	it("should return empty string for non-string input", () => {
		expect(sanitizeString("")).toBe("");
		expect(sanitizeString(null as any)).toBe("");
	});

	it("should remove accents and special characters", () => {
		expect(sanitizeString("Été 2024!")).toBe("ete-2024");
	});

	it("should replace spaces with hyphens", () => {
		expect(sanitizeString("Hello World")).toBe("hello-world");
	});

	it("should trim and lowercase", () => {
		expect(sanitizeString("  Hello World  ")).toBe("hello-world");
	});

	it("should truncate to 255 characters", () => {
		const long = "a".repeat(300);
		expect(sanitizeString(long).length).toBe(255);
	});
});

describe("sanitizeStringAdvanced", () => {
	it("should apply custom separator", () => {
		expect(sanitizeStringAdvanced("Hello World", { separator: "_" })).toBe("hello_world");
	});

	it("should apply upper case", () => {
		expect(sanitizeStringAdvanced("Hello World", { case: "upper" })).toBe("HELLO-WORLD");
	});

	it("should apply max length", () => {
		expect(sanitizeStringAdvanced("Hello World", { maxLength: 5 })).toBe("hello");
	});

	it("should allow underscores", () => {
		expect(sanitizeStringAdvanced("Hello_World", { allowUnderscores: true })).toBe("hello_world");
	});
});
