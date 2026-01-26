import type { SchemaValidatorPort } from "../../../validators/schema-validator.port.ts";
import type { CreateTicketType } from "./create-ticket-type.entity.ts";

export type CreateTicketTypeValidatorPort =
	SchemaValidatorPort<CreateTicketType>;
