import Joi from "joi";
import type { ObjectSchema } from "joi";
import type { CreateTicketField } from "../../../core/entities/ticket-field/create/create-ticket-field.entity.ts";
import { ticketFieldTypeSchema } from "./ticket-field-type.schema.ts";
import { ticketFieldContentSchema } from "./ticket-field-content.schema.ts";

export const createTicketFieldSchema: ObjectSchema<CreateTicketField> = Joi.object({
	type: ticketFieldTypeSchema,
	content: ticketFieldContentSchema,
});
