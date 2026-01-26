import type { Database } from "sqlite";
import type { Id } from "../../../../core/data/id.type.ts";
import type { PaginatedResponse } from "../../../../core/data/paginated-response.type.ts";
import type { CreateTicketField } from "../../../../core/entities/ticket-field/create/create-ticket-field.entity.ts";
import type { TicketField } from "../../../../core/entities/ticket-field/ticket-field.entity.ts";
import type { TicketFieldQuery } from "../../../../core/entities/ticket-field/ticket-field.query.ts";
import type { UpdateTicketField } from "../../../../core/entities/ticket-field/update/update-ticket-field.entity.ts";
import { CreationFailureException } from "../../../../core/errors/resource/creation-failure.exception.ts";
import { DeletationFailureException } from "../../../../core/errors/resource/deletation-failure.exception.ts";
import { NotFoundException } from "../../../../core/errors/resource/not-found.exception.ts";
import { UpdateFailureException } from "../../../../core/errors/resource/update-failure.exception.ts";
import type { ILoggerPort } from "../../../../core/ports/logger/logger-port.interface.ts";
import {
	persistentToTicketField,
	createTicketFieldToPersistent,
	updateTicketFieldToPersistent,
} from "../adaptators/ticket-field/ticket-field.adaptator.ts";
import type { DbClient } from "../db-sqlite-client.ts";
import type { Model as _Model } from "../models/model.type.ts";
import type { Query } from "../../../../core/queries/query.type.ts";
import { toSnakeCase } from "../../../../utils/mapper.ts";

type FindResult<T> = Query<T>["$fields"] extends undefined | []
	? T
	: Query<T>["$fields"] extends string[]
	? Omit<T, Query<T>["$fields"][number]>
	: T;

/**
 * class Repository
 */
export abstract class Repository<Model extends _Model> {
	public abstract readonly tableName: string;

	private get client(): Database {
		return this.db.client;
	}

	/**
	 *
	 * @param logger
	 * @param db
	 */
	public constructor(private readonly logger: ILoggerPort, private readonly db: DbClient) {}

	/**
	 *
	 * @param queries
	 * @returns
	 */
	protected getStringifiedFieldsSelected(queries: Query<Model> = {}): string {
		let oui = this.test({$fields: ['id']});

		return Array.isArray(queries.$fields) && queries.$fields.length > 0
			? queries.$fields
					.map((field: keyof Model): string => `${this.tableName}.${toSnakeCase(field as string)}`)
					.join(", ")
			: "*";
	}

	public test(queries: Query<Model> = {}): FindResult<Model> {
		return {
			id: 1,
			created_at: "2025-01-01T00:00:00.000Z",
			updated_at: "2025-01-01T00:00:00.000Z",
		} as FindResult<Model>;
	}

	/**
	 *
	 * @param id
	 */
	public async get(id: Id): Promise<FindResult<Model>> {
		const ticketTypesFounded: TicketField | null = await this.findOne(id);

		if (!ticketTypesFounded) {
			throw new NotFoundException(this.tableName, id);
		}

		return ticketTypesFounded;
	}

	/**
	 *
	 * @param id
	 */
	public async findOne(id: Id): Promise<TicketField | null> {
		const ticketTypesFounded: Model | undefined = await this.client
			.prepare(`SELECT * FROM ${this.tableName} WHERE id = ? LIMIT 1;`)
			.get(id);

		return ticketTypesFounded ? persistentToTicketField(ticketTypesFounded) : null;
	}

	/**
	 *
	 * @param queries
	 */
	public async find(queries: TicketFieldQuery = {}): Promise<PaginatedResponse<TicketField>> {
		const ticketTypesFounded: Model[] = await this.client
			.prepare(`SELECT * FROM ${this.tableName} ORDER BY name DESC;`)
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
		const ticketTypesCreated: Model | undefined = await this.client
			.prepare(
				`INSERT INTO ${this.tableName} (type, name, label, required, content) VALUES (?, ?, ?, ?, ?) RETURNING *;`
			)
			.get(...Object.values(createTicketFieldToPersistent(value)));

		if (!ticketTypesCreated) {
			throw new CreationFailureException(this.tableName);
		}

		return persistentToTicketField(ticketTypesCreated);
	}

	/**
	 *
	 * @param id
	 * @param value
	 */
	public async update(id: Id, value: UpdateTicketField): Promise<TicketField> {
		const response: TicketField | undefined = await this.client
			.prepare(
				`UPDATE ${this.tableName} SET (type = ?, name = ?, label = ?, required = ?, content = ?, updated_at = ?) WHERE id = ${id} RETURNING *;`
			)
			.get(...Object.values(updateTicketFieldToPersistent(value)));

		if (!response) {
			throw new UpdateFailureException(this.tableName, id);
		}

		return response;
	}

	/**
	 *
	 * @param id
	 */
	public async delete(id: Id): Promise<TicketField> {
		const ticketFieldToDeleted: TicketField = await this.get(id);

		const isDeleted: number = this.sql.exec(`DELETE FROM ${this.tableName} WHERE id = ?;`);

		if (isDeleted !== 1) {
			throw new DeletationFailureException(this.tableName, id);
		}

		return ticketFieldToDeleted;
	}
}
