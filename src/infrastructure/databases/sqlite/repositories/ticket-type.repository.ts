import type { Id } from "../../../../core/data/id.type.js";
import type { PaginatedResponse } from "../../../../core/data/paginated-response.type.js";
import type { CreateTicketType } from "../../../../core/entities/ticket-type/create/create-ticket-type.entity.js";
import type { TicketType } from "../../../../core/entities/ticket-type/ticket-type.entity.js";
import type { TicketTypeQuery } from "../../../../core/entities/ticket-type/ticket-type.query.js";
import type { TicketTypeRepositoryPort } from "../../../../core/ports/repositories/ticket-type.repository.port.js";
import type { UpdateTicketType } from "../../../../core/entities/ticket-type/update/update-ticket-type.entity.js";
import type { ILoggerPort } from "../../../../core/ports/logger/logger-port.interface.js";
import { NotFoundException } from "../../../../core/errors/resource/not-found.exception.js";
import { DeletationFailureException } from "../../../../core/errors/resource/deletation-failure.exception.js";
import { UpdateFailureException } from "../../../../core/errors/resource/update-failure.exception.js";
import { CreationFailureException } from "../../../../core/errors/resource/creation-failure.exception.js";
import { DbSqliteClient } from "../db-sqlite-client.js";
import { ticketTypeTableName } from "../models/ticket-type/ticket-type.model.js";
import {
	createTicketTypeToPersistent,
	persistentToTicketType,
	updateTicketTypeToPersistent,
} from "../adaptators/ticket-type/ticket-type.adaptator.js";

export class TicketTypeRepository implements TicketTypeRepositoryPort {
	public constructor(
		private readonly logger: ILoggerPort,
		private readonly db: DbSqliteClient,
	) {}

	public async get(id: Id): Promise<TicketType> {
		const ticketTypeFounded = await this.findOne(id);
		if (!ticketTypeFounded) {
			throw new NotFoundException(ticketTypeTableName, id);
		}
		return ticketTypeFounded;
	}

	public async findOne(id: Id): Promise<TicketType | null> {
		const row = await this.db.knex(ticketTypeTableName).where({ id }).first();
		return row ? persistentToTicketType(row as any) : null;
	}

	public async find(queries: TicketTypeQuery = {}): Promise<PaginatedResponse<TicketType>> {
		const rows = await this.db.knex(ticketTypeTableName).orderBy("name", "desc");
		return {
			data: rows.map((row: any) => persistentToTicketType(row)),
			pagination: {
				total: rows.length,
				page: 0,
				limit: 0,
				totalPages: 0,
				hasNext: false,
				hasPrev: false,
			},
		};
	}

	public async create(value: CreateTicketType): Promise<TicketType> {
		const [row] = await this.db.knex(ticketTypeTableName)
			.insert(createTicketTypeToPersistent(value))
			.returning("*");

		if (!row) {
			throw new CreationFailureException(ticketTypeTableName);
		}

		return persistentToTicketType(row);
	}

	public async update(id: Id, value: UpdateTicketType): Promise<TicketType> {
		const [row] = await this.db.knex(ticketTypeTableName)
			.where({ id })
			.update(updateTicketTypeToPersistent(value))
			.returning("*");

		if (!row) {
			throw new UpdateFailureException(ticketTypeTableName, id);
		}

		return persistentToTicketType(row);
	}

	public async delete(id: Id): Promise<TicketType> {
		const ticketTypeToDeleted = await this.get(id);
		const deleted = await this.db.knex(ticketTypeTableName).where({ id }).del();

		if (deleted !== 1) {
			throw new DeletationFailureException(ticketTypeTableName, id);
		}

		return ticketTypeToDeleted;
	}
}
