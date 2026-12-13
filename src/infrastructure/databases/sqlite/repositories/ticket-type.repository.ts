import type {Id} from "../../../../core/data/id.type.js";
import type {PaginatedResponse} from "../../../../core/data/paginated-response.type.js";
import type {CreateTicketType} from "../../../../core/entities/ticket-type/create/create-ticket-type.entity.js";
import type {TicketType} from "../../../../core/entities/ticket-type/ticket-type.entity.js";
import type {TicketTypeQuery} from "../../../../core/entities/ticket-type/ticket-type.query.js";
import type {TicketTypeRepositoryPort} from "../../../../core/ports/repositories/ticket-type.repository.port.js";
import type {UpdateTicketType} from "../../../../core/entities/ticket-type/update/update-ticket-type.entity.js";
import type {ILoggerPort} from "../../../../core/ports/logger/logger-port.interface.js";
import {NotFoundException} from "../../../../core/errors/resource/not-found.exception.js";
import {DeletationFailureException} from "../../../../core/errors/resource/deletation-failure.exception.js";
import {UpdateFailureException} from "../../../../core/errors/resource/update-failure.exception.js";
import {CreationFailureException} from "../../../../core/errors/resource/creation-failure.exception.js";
import type {IDbPort} from "../../../../core/ports/database/db-port.interface.js";
import {ticketTypeTableName} from "../models/ticket-type/ticket-type.model.js";
import {
    createTicketTypeToPersistent,
    persistentToTicketType,
    updateTicketTypeToPersistent,
} from "../adaptators/ticket-type/ticket-type.adaptator.js";

/**
 * class TicketTypeRepository
 */
export class TicketTypeRepository implements TicketTypeRepositoryPort {
    /**
     *
     * @param logger
     * @param db
     */
    public constructor(
        private readonly logger: ILoggerPort,
        private readonly db: IDbPort
    ) {
    }

    /**
     *
     * @param id
     */
    public async get(id: Id): Promise<TicketType> {
        const ticketTypeFounded = await this.findOne(id);
        if (!ticketTypeFounded) {
            throw new NotFoundException(ticketTypeTableName, id);
        }
        return ticketTypeFounded;
    }

    /**
     *
     * @param id
     */
    public async findOne(id: Id): Promise<TicketType | null> {
        const row = await this.db.getClient()(ticketTypeTableName).where({id}).first();
        return row ? persistentToTicketType(row as any) : null;
    }

    /**
     *
     * @param queries
     */
    public async find(queries: TicketTypeQuery = {}): Promise<PaginatedResponse<TicketType>> {
        const rows = await this.db.getClient()(ticketTypeTableName).orderBy("name", "desc");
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

    /**
     *
     * @param value
     */
    public async create(value: CreateTicketType): Promise<TicketType> {
        const [row] = await this.db.getClient()(ticketTypeTableName)
            .insert(createTicketTypeToPersistent(value))
            .returning("*");

        if (!row) {
            throw new CreationFailureException(ticketTypeTableName);
        }

        return persistentToTicketType(row);
    }

    /**
     *
     * @param id
     * @param value
     */
    public async update(id: Id, value: UpdateTicketType): Promise<TicketType> {
        const [row] = await this.db.getClient()(ticketTypeTableName)
            .where({id})
            .update(updateTicketTypeToPersistent(value))
            .returning("*");

        if (!row) {
            throw new UpdateFailureException(ticketTypeTableName, id);
        }

        return persistentToTicketType(row);
    }

    /**
     *
     * @param id
     */
    public async delete(id: Id): Promise<TicketType> {
        const ticketTypeToDeleted = await this.get(id);
        const deleted = await this.db.getClient()(ticketTypeTableName).where({id}).del();

        if (deleted !== 1) {
            throw new DeletationFailureException(ticketTypeTableName, id);
        }

        return ticketTypeToDeleted;
    }
}
