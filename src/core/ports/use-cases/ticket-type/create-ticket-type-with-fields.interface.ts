import type { CreateTicketType } from "../../../entities/ticket-type/create/create-ticket-type.entity.ts";
import type { TicketType } from "../../../entities/ticket-type/ticket-type.entity.ts";
import type { IUseCase } from "../../use-case.interface.ts";

export interface ICreateTicketTypeWithFieldsUseCase extends IUseCase<Promise<TicketType>> {
	execute(ticketType: CreateTicketType): Promise<TicketType>;
}
