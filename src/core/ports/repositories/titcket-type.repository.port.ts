import type { Id } from "../../data/id.type.ts";
import type { PaginatedResponse } from "../../data/paginated-response.type.ts";
import type { TicketTypeQuery } from "../../entities/ticket-field/ticket-type.query.ts";
import type { CreateTicketType } from "../../entities/ticket-type/create/create-ticket-type.entity.ts";
import type { TicketType } from "../../entities/ticket-type/ticket-type.entity.ts";
import type { UpdateTicketType } from "../../entities/ticket-type/update/update-ticket-type.entity.ts";

export interface TicketTypeRepositoryPort {
	get(id: Id): Promise<TicketType | null>;
	find(queries?: TicketTypeQuery): Promise<PaginatedResponse<TicketType>>;
	create(value: CreateTicketType): Promise<TicketType>;
	update(id: Id, value: UpdateTicketType): Promise<TicketType>;
	delete(id: Id): Promise<TicketType>;
}
