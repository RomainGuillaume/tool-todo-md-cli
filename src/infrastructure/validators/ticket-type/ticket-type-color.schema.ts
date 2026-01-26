import Joi from "joi";
import type { StringSchema } from "joi";
import { TicketTypeColorEnum } from "../../../core/entities/ticket-type/ticket-type-color.enum.ts";

export const ticketTypeColorSchema: StringSchema<string> = Joi.string().valid(
	...Object.values(TicketTypeColorEnum)
);
