import type { CreateTicketType } from "../../../core/entities/ticket-type/create/create-ticket-type.entity.js";
import type { TicketType } from "../../../core/entities/ticket-type/ticket-type.entity.js";
import type { ICreateTicketTypeWithFieldsUseCase } from "../../../core/ports/use-cases/ticket-type/create-ticket-type-with-fields.interface.js";
import type { TicketTypeRepositoryPort } from "../../../core/ports/repositories/ticket-type.repository.port.js";

export class CreateTicketTypeWithFieldsUseCase implements ICreateTicketTypeWithFieldsUseCase {
	public constructor(private readonly ticketTypeRepository: TicketTypeRepositoryPort) {}

	public async execute(ticketType: CreateTicketType): Promise<TicketType> {
		return await this.ticketTypeRepository.create(ticketType);
	}
}
