import type { StorageClientInterface } from "./StorageClientInterface.ts";
import type { CreateTicketType } from "./entities/ticketType/CreateTicketType.ts";
import type { TicketType } from "./entities/ticketType/TicketType.ts";
import { validate } from "../../../src/infrastructure/validators/schema-validator.ts";
import { ticketTypeSchema } from "./entities/ticketType/ticketTypeSchema.ts";

/**
 * class TicketService
 */
export class TicketService {
	/**
	 *
	 * @param storageClient
	 */
	public constructor(
		private readonly storageClient: StorageClientInterface
	) {}

	/**
	 *
	 * @param createTicketType
	 */
	public createType(createTicketType: CreateTicketType): TicketType {
		validate<TicketType>(ticketTypeSchema, createTicketType);

		const ticket: TicketType = {
			...createTicketType,
			name:
				typeof createTicketType.name === "string"
					? createTicketType.name
					: "",
		};

		this.storageClient.set("tickets", [ticket]);

		return ticket;
	}
}
