import type { CreateTicketType } from "../../../core/entities/ticket-type/create/create-ticket-type.entity.ts";
import type { CreateTicketTypeValidatorPort } from "../../../core/entities/ticket-type/create/create-titcket-type.validator.port.ts";
import { schemaValidator } from "../schema-validator.ts";
import { createTicketTypeSchema } from "./create-ticket-field.schema.ts";

/**
 *
 * @param value
 * @returns
 */
export const createTicketTypeValidator: CreateTicketTypeValidatorPort = (
	value: unknown
): CreateTicketType => {
	return schemaValidator<CreateTicketType>(createTicketTypeSchema, value);
};
