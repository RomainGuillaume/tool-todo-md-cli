import type { Id } from "../../data/id.type.js";
import type { PaginatedResponse } from "../../data/paginated-response.type.js";
import type { CreateTicketField } from "../../entities/ticket-field/create/create-ticket-field.entity.js";
import type { TicketField } from "../../entities/ticket-field/ticket-field.entity.js";
import type { TicketFieldQuery } from "../../entities/ticket-field/ticket-field.query.js";
import type { UpdateTicketField } from "../../entities/ticket-field/update/update-ticket-field.entity.js";

export interface TicketFieldRepositoryPort {
	get(id: Id): Promise<TicketField | null>;
	find(queries?: TicketFieldQuery): Promise<PaginatedResponse<TicketField>>;
	create(value: CreateTicketField): Promise<TicketField>;
	update(id: Id, value: UpdateTicketField): Promise<TicketField>;
	delete(id: Id): Promise<TicketField>;
}
