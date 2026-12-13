import Knex, {type Knex as KnexType} from "knex";
import type {ILoggerPort} from "../../../core/ports/logger/logger-port.interface.js";
import type {IDbPort} from "../../../core/ports/database/db-port.interface.js";
import {DbClientType} from "../../../core/ports/database/db-client-type.enum.js";
import {
    DbInitFailureException,
} from "../../../core/errors/system/database/db-init-failure.exception.js";
import {
    DbInitMigrationException,
} from "../../../core/errors/system/database/db-init-migration.exception.js";
import * as migrationsTable from "./migrations/migrations-table";
import * as createTicketType from "./migrations/20251103_create_ticket_type";
import * as createTicketField from "./migrations/20251104_create_ticket_field";

export interface DbSqliteClientOptions {
    connection: {
        filename: string;
    };
    migrations: {
        directory: string;
    };
}

type MigrationFn = (knex: KnexType) => Promise<void>;

interface MigrationEntry {
    name: string;
    up: MigrationFn;
    down: MigrationFn;
}

const MIGRATIONS: MigrationEntry[] = [
    {
        name: "20251103_create_ticket_type",
        up: createTicketType.up,
        down: createTicketType.down,
    },
    {
        name: "20251104_create_ticket_field",
        up: createTicketField.up,
        down: createTicketField.down,
    },
];

/**
 * Client SQLite (better-sqlite3 via Knex) implementant le port IDbPort.
 *
 * Connexion quasi-instantanee (fichier). ensureReady() ne fait que verifier
 * que la table des migrations existe et appliquer celles qui manquent : si la
 * BDD est deja a jour, l'etape se limite a deux requetes tres legeres.
 */
export class DbSqliteClient implements IDbPort {
    public readonly clientType = DbClientType.Sqlite;
    public readonly options: DbSqliteClientOptions;

    private _knex?: KnexType;
    private _isReady = false;

    /**
     *
     * @param logger
     * @param options
     */
    public constructor(
        private readonly logger: ILoggerPort,
        options: Partial<DbSqliteClientOptions>,
    ) {
        this.options = {
            connection: {filename: ""},
            migrations: {directory: "./db/migrations"},
            ...options,
        };

        try {
            this._knex = this._buildKnex(this.options);
        } catch (e: unknown) {
            throw new DbInitFailureException(
                e && typeof e.toString === "function" ? e.toString() : String(e),
            );
        }
    }

    public get isReady(): boolean {
        return this._isReady;
    }

    /**
     *
     */
    public getClient(): KnexType {
        if (!this._knex) {
            throw new DbInitFailureException("Knex client non initialise");
        }
        return this._knex;
    }

    /**
     * Connecte a la BDD et s'assure qu'elle est a jour (migrations).
     * Bloque jusqu'a ce que la BDD soit operationnelle.
     *
     * Chemin rapide (BDD deja a jour) :
     *   1. PRAGMA busy_timeout (attend si la BDD est verrouillee)
     *   2. CREATE TABLE IF NOT EXISTS migrations
     *   3. SELECT name FROM migrations   (comparaison avec la liste connue)
     * Si aucune migration en attente -> rien d'autre n'est execute.
     */
    public async ensureReady(): Promise<void> {
        const knex = this.getClient();

        try {
            // Attendre si la BDD SQLite est verrouillee par un autre processus.
            await knex.raw("PRAGMA busy_timeout = 5000");

            // S'assurer que la table de suivi des migrations existe.
            await migrationsTable.up(knex);

            const applied = await this._getAppliedMigrations(knex);

            let pending = 0;
            for (const migration of MIGRATIONS) {
                if (applied.has(migration.name)) {
                    continue;
                }

                pending += 1;
                this.logger.info(`⬆️  Exécution de la migration : ${migration.name}`);

                await migration.up(knex);
                await this._recordMigration(knex, migration.name);
                this.logger.info(`✅ Migration ${migration.name} enregistrée`);
            }

            if (pending === 0) {
                this.logger.debug("🟢 Base de données déjà à jour (aucune migration en attente)");
            }

            this._isReady = true;
        } catch (e: unknown) {
            this._isReady = false;
            throw new DbInitMigrationException(e);
        }
    }

    /**
     *
     */
    public async destroy(): Promise<void> {
        if (this._knex) {
            await this._knex.destroy();
            this._knex = undefined;
        }
        this._isReady = false;
    }

    /**
     *
     * @param knex
     * @private
     */
    private async _getAppliedMigrations(knex: KnexType): Promise<Set<string>> {
        try {
            const rows = await knex("migrations").select("name");
            return new Set(rows.map((r) => r.name as string));
        } catch {
            return new Set();
        }
    }

    /**
     *
     * @param knex
     * @param name
     * @private
     */
    private async _recordMigration(knex: KnexType, name: string): Promise<void> {
        await knex("migrations").insert({name});
    }

    /**
     *
     * @param options
     * @private
     */
    private _buildKnex(options: DbSqliteClientOptions): KnexType {
        const knex = Knex({
            client: "better-sqlite3",
            connection: {
                filename: options.connection.filename,
            },
            useNullAsDefault: true,
            pool: {
                min: 1,
                max: 5,
            },
        } as KnexType.Config);

        return knex;
    }
}
