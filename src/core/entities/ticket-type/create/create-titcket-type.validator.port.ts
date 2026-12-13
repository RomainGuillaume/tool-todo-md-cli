import type { SchemaValidatorPort } from "../../../validators/schema-validator.port.js";
import type { CreateTicketType } from "./create-ticket-type.entity";

export type CreateTicketTypeValidatorPort =
	SchemaValidatorPort<CreateTicketType>;
