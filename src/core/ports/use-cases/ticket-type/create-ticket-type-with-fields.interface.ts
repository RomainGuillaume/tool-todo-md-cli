import type { CreateTicketType } from "../../../entities/ticket-type/create/create-ticket-type.entity.js";
import type { TicketType } from "../../../entities/ticket-type/ticket-type.entity.js";
import type { TicketTypeRepositoryPort } from "../../repositories/ticket-type.repository.port.js";

export interface ICreateTicketTypeWithFieldsUseCase {
	execute(ticketType: CreateTicketType): Promise<TicketType>;
}
