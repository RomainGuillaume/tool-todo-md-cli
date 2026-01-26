import type { UpdateTicketType } from "../../../core/entities/ticket-type/update/update-ticket-type.entity.ts";
import type { UpdateTicketTypeValidatorPort } from "../../../core/entities/ticket-type/update/update-ticket-type.validator.port.ts";
import { schemaValidator } from "../schema-validator.ts";
import { updateTicketTypeSchema } from "./update-ticket-type.schema.ts";

/**
 *
 * @param value
 * @returns
 */
export const updateTicketTypeValidator: UpdateTicketTypeValidatorPort = (
	value: unknown
): UpdateTicketType => {
	return schemaValidator<UpdateTicketType>(updateTicketTypeSchema, value);
};
