import type { SchemaValidatorPort } from "../../../validators/schema-validator.port.ts";
import type { UpdateTicketType } from "./update-ticket-type.entity.ts";

export type UpdateTicketTypeValidatorPort =
	SchemaValidatorPort<UpdateTicketType>;
