import type { SchemaValidatorPort } from "../../../validators/schema-validator.port.js";
import type { UpdateTicketType } from "./update-ticket-type.entity";

export type UpdateTicketTypeValidatorPort =
	SchemaValidatorPort<UpdateTicketType>;
