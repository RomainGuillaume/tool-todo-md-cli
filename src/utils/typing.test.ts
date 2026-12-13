import { describe, it, expect } from "vitest";
import { isDate } from "./typing";

describe("isDate", () => {
	it("should return true for Date instances", () => {
		expect(isDate(new Date())).toBe(true);
		expect(isDate(new Date("2024-01-01"))).toBe(true);
	});

	it("should return false for non-Date values", () => {
		expect(isDate(null)).toBe(false);
		expect(isDate(undefined)).toBe(false);
		expect(isDate("2024-01-01")).toBe(false);
		expect(isDate(2024)).toBe(false);
		expect(isDate({})).toBe(false);
	});

	it("should return false for invalid Date", () => {
		const invalid = new Date("invalid");
		expect(isDate(invalid)).toBe(false);
	});
});
