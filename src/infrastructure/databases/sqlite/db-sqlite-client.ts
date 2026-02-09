import type { Database as DbSqlite } from "sqlite";
import type { DbSqliteClientOptions } from "./db-sqlite-client-options.type.ts";
import type { DbClientInteface } from "../db/src/core/db-client.interface.ts";
import type { ILoggerPort } from "../../../core/ports/logger/logger-port.interface.ts";
import type { DbConnectorInterface } from "../db/src/core/db-connector.interface.ts";
import type { DbMigratorInterface } from "../db/src/migrations/db-migrator.interface.ts";
import type { DbQueryBuilderInterface } from "../db/src/query-builder/db-query-builder.interface.ts";

/**
 * class DbSqliteClient
 */
export class DbSqliteClient implements DbClientInteface<DbSqlite, DbSqliteClientOptions> {
	private _connector: DbConnectorInterface<DbSqlite, DbSqliteClientOptions>;

	public get connector(): DbConnectorInterface<DbSqlite, DbSqliteClientOptions> {
		return this._connector;
	}

	public get migrate(): DbMigratorInterface {
		return null as any;
	}

	public get query(): DbQueryBuilderInterface {
		return null as any;
	}

	public readonly options: DbSqliteClientOptions = {
		connection: {
			filename: "",
		},
		migrations: {
			directory: "./db/migrations",
		},
	};

	/**
	 *
	 * @param logger
	 * @param partialOptions
	 */
	public constructor(private readonly logger: ILoggerPort, partialOptions: Partial<DbSqliteClientOptions>) {
		this.options = {
			...this.options,
			...partialOptions,
		};

		this._connector = null as any;
	}
}

// export class DbClient implements DbClientInteface<Database, DbClientSqliteOptions> {
// 	private readonly db: Database;
// 	private readonly options: DbClientSqliteOptions = {
// 		connection: {
// 			filename: "",
// 		},
// 		migrations: {
// 			directory: "./db/migrations",
// 		},
// 	};

// 	private get migrationsDir(): string {
// 		return this.options.migrations.directory;
// 	}

// 	public get raw(): Database {
// 		return this.db;
// 	}

// 	/**
// 	 *
// 	 * @param logger
// 	 * @param partialOptions
// 	 * @returns
// 	 */
// 	public constructor(private readonly logger: ILoggerPort, partialOptions: Partial<DbClientSqliteOptions>) {
// 		this.options = {
// 			...this.options,
// 			...partialOptions,
// 		};

// 		try {
// 			this.db = new Database(this.options.connection.filename);
// 			this.db.exec("PRAGMA foreign_keys = ON;");
// 			this.db.exec("PRAGMA journal_mode = WAL;");
// 			this.db.exec("PRAGMA synchronous = NORMAL;");
// 			this.ensureMigrationsTable();
// 		} catch (e: unknown) {
// 			throw new DbInitFailureException(e && typeof e.toString === "function" ? e.toString() : String(e));
// 		}

// 		return this;
// 	}

// 	/**
// 	 *
// 	 */
// 	private ensureMigrationsTable(): void {
// 		this.db.exec(`
// 			CREATE TABLE IF NOT EXISTS migrations (
// 				id INTEGER PRIMARY KEY AUTOINCREMENT,
// 				name TEXT UNIQUE NOT NULL,
// 				run_at DATETIME DEFAULT CURRENT_TIMESTAMP
// 			);`);
// 	}

// 	/**
// 	 *
// 	 * @returns
// 	 */
// 	private getExecutedMigrations(): Set<string> {
// 		const rows: IMigration[] = this.db.prepare("SELECT name FROM migrations;").all();

// 		return new Set(rows.map((row: IMigration) => row.name));
// 	}

// 	/**
// 	 *
// 	 * @returns
// 	 */
// 	private async getMigrationFiles(): Promise<string[]> {
// 		const files: string[] = [];

// 		for await (const entry of Deno.readDir(this.migrationsDir)) {
// 			if (entry.isFile && entry.name.endsWith(".ts")) {
// 				files.push(`${this.migrationsDir}/${entry.name}`);
// 			}
// 		}

// 		return files.sort();
// 	}

// 	/**
// 	 *
// 	 */
// 	public async migrationsUp(): Promise<this> {
// 		try {
// 			const applied = await this.getExecutedMigrations(),
// 				files = await this.getMigrationFiles();

// 			for (const file of files) {
// 				const name = file.split("/").pop()!;

// 				if (applied.has(name)) {
// 					this.logger.info(`🟢 Migration déjà appliquée : ${name}`);
// 					continue;
// 				}

// 				this.logger.info(`⬆️  Exécution de la migration : ${name}`);

// 				this.logger.info(`file://${file}`);

// 				const mod: MigrationFile = await import(`file://${file}`);

// 				await mod.up(this.db);

// 				this.db.exec("INSERT INTO migrations (name) VALUES (?);", name);

// 				this.logger.info(`✅ Migration ${name} enregistrée`);
// 			}
// 		} catch (e: unknown) {
// 			throw new DbInitMigrationException(e);
// 		}

// 		return this;
// 	}

// 	/**
// 	 *
// 	 */
// 	public async migrationsDown(): Promise<this> {
// 		try {
// 			const applied = [...(await this.getExecutedMigrations())],
// 				files = await this.getMigrationFiles();

// 			const appliedMigrations = files.filter((f) => applied.includes(f.split("/").pop()!)).reverse();

// 			for (const file of appliedMigrations) {
// 				const name = file.split("/").pop()!;

// 				this.logger.info(`⬇️  Revert de la migration : ${name}`);

// 				const mod: MigrationFile = await import(`file://${Deno.cwd()}/${file}`);

// 				await mod.down(this.db);

// 				this.db.exec("DELETE FROM migrations WHERE name = ?", name);

// 				this.logger.info(`🗑️  Migration ${name} retirée`);
// 			}
// 		} catch (e: unknown) {
// 			throw new DbInitMigrationException(e);
// 		}

// 		return this;
// 	}

// 	/**
// 	 *
// 	 */
// 	public close(): void {
// 		this.db.close();
// 	}
// }
