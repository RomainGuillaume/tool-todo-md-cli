import Joi from "joi";
import type { ObjectSchema } from "joi";
import { ticketFieldTypeSchema } from "./ticket-field-type.schema.ts";
import type { UpdateTicketField } from "../../../core/entities/ticket-field/update/update-ticket-field.entity.ts";
import { ticketFieldContentSchema } from "./ticket-field-content.schema.ts";

export const updateTicketFieldSchema: ObjectSchema<UpdateTicketField> = Joi.object({
	type: ticketFieldTypeSchema.optional(),
	content: ticketFieldContentSchema.optional(),
});
