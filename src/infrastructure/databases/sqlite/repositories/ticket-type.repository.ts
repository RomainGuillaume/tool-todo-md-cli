import type { Database } from "sqlite";
import type { DbClient } from "../db-sqlite-client.ts";
import type { Id } from "../../../../core/data/id.type.ts";
import type { PaginatedResponse } from "../../../../core/data/paginated-response.type.ts";
import type { CreateTicketType } from "../../../../core/entities/ticket-type/create/create-ticket-type.entity.ts";
import type { TicketType } from "../../../../core/entities/ticket-type/ticket-type.entity.ts";
import type { TicketTypeQuery } from "../../../../core/entities/ticket-type/ticket-type.query.ts";
import type { TicketTypeRepositoryPort } from "../../../../core/ports/repositories/titcket-type.repository.port.ts";
import type { UpdateTicketType } from "../../../../core/entities/ticket-type/update/update-ticket-type.entity.ts";
import { ticketTypeTableName, type TicketTypeModel } from "../models/ticket-type/ticket-type.model.ts";
import {
	createTicketTypeToPersistent,
	persistentToTicketType,
	updateTicketTypeToPersistent,
} from "../adaptators/ticket-type/ticket-type.adaptator.ts";
import type { ILoggerPort } from "../../../../core/ports/logger/logger-port.interface.ts";
import { NotFoundException } from "../../../../core/errors/resource/not-found.exception.ts";
import { DeletationFailureException } from "../../../../core/errors/resource/deletation-failure.exception.ts";
import { UpdateFailureException } from "../../../../core/errors/resource/update-failure.exception.ts";
import { CreationFailureException } from "../../../../core/errors/resource/creation-failure.exception.ts";

/**
 * class TicketTypeRepository
 */
export class TicketTypeRepository implements TicketTypeRepositoryPort {
	/**
	 *
	 * @param logger
	 * @param db
	 */
	public constructor(private readonly logger: ILoggerPort, private readonly db: DbClient) {}

	/**
	 *
	 * @param id
	 */
	public async get(id: Id): Promise<TicketType> {
		const ticketTypesFounded: TicketType | null = await this.findOne(id);

		if (!ticketTypesFounded) {
			throw new NotFoundException(ticketTypeTableName, id);
		}

		return ticketTypesFounded;
	}

	/**
	 *
	 * @param id
	 */
	public async findOne(id: Id): Promise<TicketType | null> {
		const ticketTypesFounded: TicketTypeModel | undefined = await this.db.raw
			.prepare(`SELECT * FROM ${ticketTypeTableName} WHERE id = ? LIMIT 1;`)
			.get(id);

		return ticketTypesFounded ? persistentToTicketType(ticketTypesFounded) : null;
	}

	/**
	 *
	 * @param queries
	 */
	public async find(queries: TicketTypeQuery = {}): Promise<PaginatedResponse<TicketType>> {
		const ticketTypesFounded: TicketTypeModel[] = await this.db.raw
			.prepare(`SELECT * FROM ${ticketTypeTableName} ORDER BY name DESC;`)
			.all();

		return {
			data: ticketTypesFounded.map(persistentToTicketType),
			pagination: {
				total: 0,
				page: 0,
				limit: 0,
				totalPages: 0,
				hasNext: false,
				hasPrev: false,
			},
		};
	}

	/**
	 *
	 * @param value
	 */
	public async create(value: CreateTicketType): Promise<TicketType> {
		const ticketTypesCreated: TicketTypeModel | undefined = await this.db.raw
			.prepare(`INSERT INTO ${ticketTypeTableName} (name, color) VALUES (?, ?) RETURNING *;`)
			.get(...Object.values(createTicketTypeToPersistent(value)));

		if (!ticketTypesCreated) {
			throw new CreationFailureException(ticketTypeTableName);
		}

		return persistentToTicketType(ticketTypesCreated);
	}

	/**
	 *
	 * @param id
	 * @param value
	 */
	public async update(id: Id, value: UpdateTicketType): Promise<TicketType> {
		const response: TicketType | undefined = await this.db.raw
			.prepare(
				`UPDATE ${ticketTypeTableName} SET (name = ?, color = ?, updated_at = ?) WHERE id = ${id} RETURNING *;`
			)
			.get(...Object.values(updateTicketTypeToPersistent(value)));

		if (!response) {
			throw new UpdateFailureException(ticketTypeTableName, id);
		}

		return response;
	}

	/**
	 *
	 * @param id
	 */
	public async delete(id: Id): Promise<TicketType> {
		const ticketTypeToDeleted: TicketType = await this.get(id);

		const isDeleted: number = this.db.raw.exec(`DELETE FROM ${ticketTypeTableName} WHERE id = ?;`);

		if (isDeleted !== 1) {
			throw new DeletationFailureException(ticketTypeTableName, id);
		}

		return ticketTypeToDeleted;
	}
}
