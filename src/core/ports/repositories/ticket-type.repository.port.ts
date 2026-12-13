import type { Id } from "../../data/id.type.js";
import type { PaginatedResponse } from "../../data/paginated-response.type.js";
import type { TicketTypeQuery } from "../../entities/ticket-type/ticket-type.query.js";
import type { CreateTicketType } from "../../entities/ticket-type/create/create-ticket-type.entity.js";
import type { TicketType } from "../../entities/ticket-type/ticket-type.entity.js";
import type { UpdateTicketType } from "../../entities/ticket-type/update/update-ticket-type.entity.js";

export interface TicketTypeRepositoryPort {
	get(id: Id): Promise<TicketType | null>;
	find(queries?: TicketTypeQuery): Promise<PaginatedResponse<TicketType>>;
	create(value: CreateTicketType): Promise<TicketType>;
	update(id: Id, value: UpdateTicketType): Promise<TicketType>;
	delete(id: Id): Promise<TicketType>;
}
