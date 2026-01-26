import Joi from "joi";
import type { StringSchema } from "joi";
import { TicketFieldTypeEnum } from "../../../core/entities/ticket-field/ticket-field-type.enum.ts";

export const ticketFieldTypeSchema: StringSchema<string> = Joi.string().valid(...Object.values(TicketFieldTypeEnum));
