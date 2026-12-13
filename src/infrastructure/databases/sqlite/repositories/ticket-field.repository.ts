import type {Id} from "../../../../core/data/id.type.js";
import type {PaginatedResponse} from "../../../../core/data/paginated-response.type.js";
import type {CreateTicketField} from "../../../../core/entities/ticket-field/create/create-ticket-field.entity.js";
import type {TicketField} from "../../../../core/entities/ticket-field/ticket-field.entity.js";
import type {TicketFieldQuery} from "../../../../core/entities/ticket-field/ticket-field.query.js";
import type {UpdateTicketField} from "../../../../core/entities/ticket-field/update/update-ticket-field.entity.js";
import type {TicketFieldRepositoryPort} from "../../../../core/ports/repositories/ticket-field.repository.port.js";
import type {ILoggerPort} from "../../../../core/ports/logger/logger-port.interface.js";
import {NotFoundException} from "../../../../core/errors/resource/not-found.exception.js";
import {DeletationFailureException} from "../../../../core/errors/resource/deletation-failure.exception.js";
import {UpdateFailureException} from "../../../../core/errors/resource/update-failure.exception.js";
import {CreationFailureException} from "../../../../core/errors/resource/creation-failure.exception.js";
import type {IDbPort} from "../../../../core/ports/database/db-port.interface.js";
import {ticketFieldTableName} from "../models/ticket-field/ticket-field.model.js";
import {
    createTicketFieldToPersistent,
    persistentToTicketField,
    updateTicketFieldToPersistent,
} from "../adaptators/ticket-field/ticket-field.adaptator.js";

/**
 * class TicketFieldRepository
 */
export class TicketFieldRepository implements TicketFieldRepositoryPort {
    public constructor(
        private readonly logger: ILoggerPort,
        private readonly db: IDbPort,
    ) {
    }

    /**
     *
     * @param id
     */
    public async get(id: Id): Promise<TicketField> {
        const ticketFieldFounded = await this.findOne(id);
        if (!ticketFieldFounded) {
            throw new NotFoundException(ticketFieldTableName, id);
        }
        return ticketFieldFounded;
    }

    /**
     *
     * @param id
     */
    public async findOne(id: Id): Promise<TicketField | null> {
        const row = await this.db.getClient()(ticketFieldTableName).where({id}).first();
        return row ? persistentToTicketField(row) : null;
    }

    /**
     *
     * @param queries
     */
    public async find(queries: TicketFieldQuery = {}): Promise<PaginatedResponse<TicketField>> {
        const rows = await this.db.getClient()(ticketFieldTableName).orderBy("name", "desc");
        return {
            data: rows.map((row: any) => persistentToTicketField(row)),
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

    /**
     *
     * @param value
     */
    public async create(value: CreateTicketField): Promise<TicketField> {
        const [row] = await this.db.getClient()(ticketFieldTableName)
            .insert(createTicketFieldToPersistent(value))
            .returning("*");

        if (!row) {
            throw new CreationFailureException(ticketFieldTableName);
        }

        return persistentToTicketField(row);
    }

    /**
     *
     * @param id
     * @param value
     */
    public async update(id: Id, value: UpdateTicketField): Promise<TicketField> {
        const [row] = await this.db.getClient()(ticketFieldTableName)
            .where({id})
            .update(updateTicketFieldToPersistent(value))
            .returning("*");

        if (!row) {
            throw new UpdateFailureException(ticketFieldTableName, id);
        }

        return persistentToTicketField(row);
    }

    /**
     *
     * @param id
     */
    public async delete(id: Id): Promise<TicketField> {
        const ticketFieldToDeleted = await this.get(id);
        const deleted = await this.db.getClient()(ticketFieldTableName).where({id}).del();

        if (deleted !== 1) {
            throw new DeletationFailureException(ticketFieldTableName, id);
        }

        return ticketFieldToDeleted;
    }
}
