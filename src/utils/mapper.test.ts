import { describe, it, expect } from "vitest";
import { toSnakeCase } from "./mapper";

describe("toSnakeCase", () => {
	it("should convert camelCase to snake_case", () => {
		expect(toSnakeCase("ticketType")).toBe("ticket_type");
		expect(toSnakeCase("ticketTypeId")).toBe("ticket_type_id");
	});

	it("should handle PascalCase", () => {
		expect(toSnakeCase("TicketType")).toBe("ticket_type");
	});

	it("should handle kebab-case", () => {
		expect(toSnakeCase("ticket-type")).toBe("ticket_type");
	});

	it("should handle spaces", () => {
		expect(toSnakeCase("ticket type")).toBe("ticket_type");
	});

	it("should handle numbers", () => {
		expect(toSnakeCase("ticketType2")).toBe("ticket_type_2");
		expect(toSnakeCase("type2Name")).toBe("type_2_name");
	});

	it("should trim and collapse underscores", () => {
		expect(toSnakeCase("  __ticket__type__  ")).toBe("ticket_type");
	});
});
