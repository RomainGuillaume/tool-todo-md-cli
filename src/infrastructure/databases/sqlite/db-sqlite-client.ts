import Knex, { type Knex as KnexType } from "knex";
import type { ILoggerPort } from "../../../core/ports/logger/logger-port.interface.js";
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

export class DbSqliteClient {
	public readonly knex: KnexType;
	public readonly options: DbSqliteClientOptions;

	public constructor(
		private readonly logger: ILoggerPort,
		options: Partial<DbSqliteClientOptions>,
	) {
		this.options = {
			connection: { filename: "" },
			migrations: { directory: "./db/migrations" },
			...options,
		};

		try {
			this.knex = this._buildKnex(this.options);
		} catch (e: unknown) {
			throw new DbInitFailureException(
				e && typeof e.toString === "function" ? e.toString() : String(e),
			);
		}
	}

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

	public async migrationsUp(): Promise<void> {
		try {
			// Ensure migrations table exists
			await migrationsTable.up(this.knex);

			const applied = await this._getAppliedMigrations();

			for (const migration of MIGRATIONS) {
				if (applied.has(migration.name)) {
					this.logger.info(`🟢 Migration déjà appliquée : ${migration.name}`);
					continue;
				}

				this.logger.info(`⬆️  Exécution de la migration : ${migration.name}`);

				await migration.up(this.knex);

				await this._recordMigration(migration.name);
				this.logger.info(`✅ Migration ${migration.name} enregistrée`);
			}
		} catch (e: unknown) {
			throw new DbInitMigrationException(e);
		}
	}

	private async _getAppliedMigrations(): Promise<Set<string>> {
		try {
			const rows = await this.knex("migrations").select("name");
			return new Set(rows.map((r) => r.name as string));
		} catch {
			return new Set();
		}
	}

	private async _recordMigration(name: string): Promise<void> {
		await this.knex("migrations").insert({ name });
	}

	public async destroy(): Promise<void> {
		await this.knex.destroy();
	}
}
