import type { CreateTicketType } from "../../../core/entities/ticket-type/create/create-ticket-type.entity.ts";
import type { TicketType } from "../../../core/entities/ticket-type/ticket-type.entity.ts";
import type { TicketTypeRepositoryPort } from "../../../core/ports/repositories/titcket-type.repository.port.ts";
import type { ICreateTicketTypeWithFieldsUseCase } from "../../../core/ports/use-cases/ticket-type/create-ticket-type-with-fields.interface.ts";

/**
 * class CreateTicketTypeWithFieldsUseCase
 */
export class CreateTicketTypeWithFieldsUseCase implements ICreateTicketTypeWithFieldsUseCase {
	public constructor(private readonly ticketTypeRepository: TicketTypeRepositoryPort) {}

	/**
	 *
	 * @param ticketType
	 * @returns
	 */
	public async execute(ticketType: CreateTicketType): Promise<TicketType> {
		return await this.ticketTypeRepository.create(ticketType);
	}
}
