import type { DbClient } from "../db-sqlite-client.ts";
import type { Id } from "../../../../core/data/id.type.ts";
import type { PaginatedResponse } from "../../../../core/data/paginated-response.type.ts";
import type { ILoggerPort } from "../../../../core/ports/logger/logger-port.interface.ts";
import { NotFoundException } from "../../../../core/errors/resource/not-found.exception.ts";
import { DeletationFailureException } from "../../../../core/errors/resource/deletation-failure.exception.ts";
import { UpdateFailureException } from "../../../../core/errors/resource/update-failure.exception.ts";
import { CreationFailureException } from "../../../../core/errors/resource/creation-failure.exception.ts";
import type { TicketFieldRepositoryPort } from "../../../../core/ports/repositories/ticket-field.repository.port.ts";
import type { TicketField } from "../../../../core/entities/ticket-field/ticket-field.entity.ts";
import { type TicketFieldModel, ticketFieldTableName } from "../models/ticket-field/ticket-field.model.ts";
import type { TicketFieldQuery } from "../../../../core/entities/ticket-field/ticket-field.query.ts";
import type { UpdateTicketField } from "../../../../core/entities/ticket-field/update/update-ticket-field.entity.ts";
import type { CreateTicketField } from "../../../../core/entities/ticket-field/create/create-ticket-field.entity.ts";
import {
	createTicketFieldToPersistent,
	persistentToTicketField,
	updateTicketFieldToPersistent,
} from "../adaptators/ticket-field/ticket-field.adaptator.ts";

/**
 * class TicketFieldRepository
 */
export class TicketFieldRepository implements TicketFieldRepositoryPort {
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
	public async get(id: Id): Promise<TicketField> {
		const ticketTypesFounded: TicketField | null = await this.findOne(id);

		if (!ticketTypesFounded) {
			throw new NotFoundException(ticketFieldTableName, id);
		}

		return ticketTypesFounded;
	}

	/**
	 *
	 * @param id
	 */
	public async findOne(id: Id): Promise<TicketField | null> {
		const ticketTypesFounded: TicketFieldModel | undefined = await this.db.raw
			.prepare(`SELECT * FROM ${ticketFieldTableName} WHERE id = ? LIMIT 1;`)
			.get(id);

		return ticketTypesFounded ? persistentToTicketField(ticketTypesFounded) : null;
	}

	/**
	 *
	 * @param queries
	 */
	public async find(queries: TicketFieldQuery = {}): Promise<PaginatedResponse<TicketField>> {
		const ticketTypesFounded: TicketFieldModel[] = await this.db.raw
			.prepare(`SELECT * FROM ${ticketFieldTableName} ORDER BY name DESC;`)
			.all();

		return {
			data: ticketTypesFounded.map(persistentToTicketField),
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
	public async create(value: CreateTicketField): Promise<TicketField> {
		const ticketTypesCreated: TicketFieldModel | undefined = await this.db.raw
			.prepare(
				`INSERT INTO ${ticketFieldTableName} (type, name, label, required, content) VALUES (?, ?, ?, ?, ?) RETURNING *;`
			)
			.get(...Object.values(createTicketFieldToPersistent(value)));

		if (!ticketTypesCreated) {
			throw new CreationFailureException(ticketFieldTableName);
		}

		return persistentToTicketField(ticketTypesCreated);
	}

	/**
	 *
	 * @param id
	 * @param value
	 */
	public async update(id: Id, value: UpdateTicketField): Promise<TicketField> {
		const response: TicketField | undefined = await this.db.raw
			.prepare(
				`UPDATE ${ticketFieldTableName} SET (type = ?, name = ?, label = ?, required = ?, content = ?, updated_at = ?) WHERE id = ${id} RETURNING *;`
			)
			.get(...Object.values(updateTicketFieldToPersistent(value)));

		if (!response) {
			throw new UpdateFailureException(ticketFieldTableName, id);
		}

		return response;
	}

	/**
	 *
	 * @param id
	 */
	public async delete(id: Id): Promise<TicketField> {
		const ticketFieldToDeleted: TicketField = await this.get(id);

		const isDeleted: number = this.db.raw.exec(`DELETE FROM ${ticketFieldTableName} WHERE id = ?;`);

		if (isDeleted !== 1) {
			throw new DeletationFailureException(ticketFieldTableName, id);
		}

		return ticketFieldToDeleted;
	}
}
