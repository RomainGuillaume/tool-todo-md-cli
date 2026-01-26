import Joi from "joi";
import type { ObjectSchema } from "joi";
import type { UpdateTicketType } from "../../../core/entities/ticket-type/update/update-ticket-type.entity.ts";
import { ticketTypeColorSchema } from "./ticket-type-color.schema.ts";

export const updateTicketTypeSchema: ObjectSchema<UpdateTicketType> =
	Joi.object({
		name: Joi.string().alphanum().min(3).max(30).optional(),
		color: ticketTypeColorSchema.optional(),
	});
