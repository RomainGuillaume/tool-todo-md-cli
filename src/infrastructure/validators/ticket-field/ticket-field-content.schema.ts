import Joi from "joi";

export const ticketFieldContentSchema = Joi.object({ _value: Joi.any() }).default({ _value: null });
