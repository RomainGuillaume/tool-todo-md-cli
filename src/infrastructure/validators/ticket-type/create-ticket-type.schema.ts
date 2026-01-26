import Joi from "joi";
import type { ObjectSchema } from "joi";
import type { CreateTicketType } from "../../../core/entities/ticket-type/create/create-ticket-type.entity.ts";
import { ticketTypeColorSchema } from "./ticket-type-color.schema.ts";

export const createTicketTypeSchema: ObjectSchema<CreateTicketType> =
	Joi.object({
		name: Joi.string().alphanum().min(3).max(30).optional(),
		color: ticketTypeColorSchema,
	});
