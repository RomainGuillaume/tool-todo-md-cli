import type { SchemaValidatorPort } from "../../../validators/schema-validator.port.ts";
import type { UpdateTicketField } from "./update-ticket-type.entity.ts";

export type UpdateTicketFieldValidatorPort = SchemaValidatorPort<UpdateTicketField>;
