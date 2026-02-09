import { Database as DbSqlite, type Statement } from "sqlite";
import type { DbConnectorInterface } from "../db/src/core/db-connector.interface.ts";
import type { ILoggerPort } from "../../../core/ports/logger/logger-port.interface.ts";
import type { DbSqliteClientOptions } from "./db-sqlite-client-options.type.ts";
import { exceptionToString } from "../db/helpers.ts";

/**
 * TODO : here !
 * class DbSqliteConnector
 */
export class DbSqliteConnector implements DbConnectorInterface<DbSqlite, DbSqliteClientOptions> {
	private readonly defaultMaxPool: number = 5;
	private readonly defaultMinPool: number = 1;
	private db: DbSqlite | null = null;
	private connections: DbSqlite[] = [];
	private connectionPool: DbSqlite[] = [];
	private isInitialized = false;

	/**
	 *
	 * @param logger
	 * @param config
	 */
	public constructor(
		private readonly logger: ILoggerPort,
		private readonly config: DbSqliteClientOptions,
	) {}

	/**
	 * Récupère une connexion du pool
	 */
	public async getConnection(): Promise<DbSqlite> {
		if (!this.isInitialized) {
			this.initialize();
		}

		if (this.connectionPool.length > 0) {
			return this.connectionPool.pop()!;
		}

		// Crée une nouvelle connexion si le pool est vide
		const maxPoolSize = this.config.pool?.max || 5;
		if (this.connections.length < maxPoolSize) {
			const connection = new DbSqlite(this.config.connection.filename);
			this.connections.push(connection);
			return connection;
		}

		throw new Error("Pool de connexions épuisé");
	}

	/**
	 * Initialise la connexion et le pool
	 */
	public initialize(): this {
		if (this.isInitialized) {
			try {
				this.db = new DbSqlite(this.config.connection.filename);

				const minPoolSize: number = this.config.pool?.min || this.defaultMinPool;

				for (let i = 0; i < minPoolSize; i++) {
					const connection = new DbSqlite(this.config.connection.filename);

					this.connections.push(connection);
					this.connectionPool.push(connection);
				}

				this.isInitialized = true;

				this.logger.debug(`✅ SQLite connecté: ${this.config.connection.filename}`);
				this.logger.debug(`📊 Pool initialisé avec ${this.connectionPool.length} connexions`);
			} catch (e: unknown) {
				this.logger.error(`❌ Erreur d'initialisation SQLite: ${exceptionToString(e)}`, e);
				throw e;
			}
		}

		return this;
	}

	/**
	 * Exécute une requête SQL
	 *
	 * @param sql
	 * @param params
	 * @returns
	 */
	public async query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
		let connection: DbSqlite | undefined;

		try {
			connection = await this.getConnection();

			this.logger.debug(`🔍 SQL: ${sql}`);

			if (params.length > 0) {
				this.logger.debug(
					`📊 Params:`,
					params.reduce((acc: any, param: any, index: number) => {
						acc[index] = param;
						return acc;
					}, {}),
				);
			}

			const query: Statement = connection.prepare(sql),
				results: T[] = [];

			if (sql.trim().toUpperCase().startsWith("SELECT")) {
				for (const row of query.iter(params)) {
					const obj: any = {};

					for (let i = 0; i < query.columnNames().length; i++) {
						const column: string = query.columnNames()[i];
						obj[column] = row[i];
					}

					results.push(obj as T);
				}
			} else {
				query.run(params);

				if (sql.trim().toUpperCase().startsWith("INSERT")) {
					const lastIdResult: Statement = connection.prepare("SELECT last_insert_rowid() as id"),
						lastId: { id: number } | undefined = lastIdResult.get();

					if (lastId) {
						results.push({ id: lastId.id } as T);
					}
				}
			}

			query.finalize();

			return results;
		} catch (e: unknown) {
			this.logger.error(`❌ Erreur SQL: ${exceptionToString(e)}`);
			this.logger.error(`   Requête: ${sql}`);
			if (params.length > 0) console.error(`   Paramètres:`, params);
			throw e;
		} finally {
			if (connection) {
				this.releaseConnection(connection);
			}
		}
	}

	/**
	 * Exécute une requête et retourne le premier résultat
	 *
	 * @param sql
	 * @param params
	 * @returns
	 */
	public async first<T = any>(sql: string, params: any[] = []): Promise<T | null> {
		const results = await this.query<T>(sql, params);

		return results[0] || null;
	}

	/**
	 * Exécute une requête d'insertion et retourne l'ID inséré
	 *
	 * @param sql
	 * @param params
	 * @returns
	 */
	public async insert(sql: string, params: any[] = []): Promise<number> {
		if (!sql.trim().toUpperCase().startsWith("INSERT")) {
			throw new Error("La méthode insert ne peut être utilisée qu'avec des requêtes INSERT");
		}

		await this.query(sql, params);

		const result = await this.query<{ id: number }>("SELECT last_insert_rowid() as id");

		return result[0]?.id || 0;
	}

	/**
	 * Exécute une requête d'insertion avec retour des données insérées
	 *
	 * @param sql
	 * @param params
	 * @returns
	 */
	public async insertAndReturn<T = any>(sql: string, params: any[] = []): Promise<T | null> {
		const id = await this.insert(sql, params);

		if (id === 0) return null;

		const tableName = this.extractTableNameFromInsert(sql);

		if (tableName) {
			return await this.first<T>(`SELECT * FROM ${tableName} WHERE id = ?`, [id]);
		}

		return null;
	}

	/**
	 * Exécute une requête de mise à jour
	 */
	public async update(sql: string, params: any[] = []): Promise<number> {
		if (!sql.trim().toUpperCase().startsWith("UPDATE")) {
			throw new Error("La méthode update ne peut être utilisée qu'avec des requêtes UPDATE");
		}

		await this.query(sql, params);

		const result = await this.query<{ changes: number }>("SELECT changes() as changes");

		return result[0]?.changes || 0;
	}

	/**
	 * Exécute une requête de suppression
	 */
	public async delete(sql: string, params: any[] = []): Promise<number> {
		if (!sql.trim().toUpperCase().startsWith("DELETE")) {
			throw new Error("La méthode delete ne peut être utilisée qu'avec des requêtes DELETE");
		}

		await this.query(sql, params);

		const result = await this.query<{ changes: number }>("SELECT changes() as changes");

		return result[0]?.changes || 0;
	}

	/**
	 * Exécute plusieurs requêtes en batch
	 */
	public async batch(queries: Array<{ query: string; params?: unknown[] }>): Promise<void> {
		let connection: DbSqlite | undefined;

		try {
			connection = await this.getConnection();

			connection.exec("BEGIN TRANSACTION");

			for (const query of queries) {
				const stmt: Statement = connection.prepare(query.query);
				stmt.run((query.params || []) as any);
				stmt.finalize();
			}

			connection.exec("COMMIT");
		} catch (error) {
			if (connection) {
				connection.exec("ROLLBACK");
			}
			throw error;
		} finally {
			if (connection) {
				this.releaseConnection(connection);
			}
		}
	}

	/**
	 * Vérifie la connexion à la base de données
	 */
	public async healthCheck(): Promise<boolean> {
		try {
			await this.query("SELECT 1");
			return true;
		} catch {
			return false;
		}
	}

	/**
	 * Ferme toutes les connexions
	 */
	public async destroy(): Promise<void> {
		try {
			for (const connection of this.connections) {
				connection.close();
			}

			this.connections = [];
			this.connectionPool = [];
			this.isInitialized = false;

			this.logger.debug("✅ Toutes les connexions SQLite ont été fermées");
		} catch (e: unknown) {
			this.logger.error(`❌ ${exceptionToString(e)}`, e);
			throw e;
		}
	}

	/**
	 * Crée une table si elle n'existe pas
	 */
	public async createTableIfNotExists(tableName: string, schema: string): Promise<void> {
		await this.query(`CREATE TABLE IF NOT EXISTS ${tableName} (${schema})`);
	}

	/**
	 * Supprime une table si elle existe
	 */
	public async dropTableIfExists(tableName: string): Promise<void> {
		await this.query(`DROP TABLE IF EXISTS ${tableName}`);
	}

	/**
	 * Extrait le nom de la table d'une requête INSERT
	 */
	private extractTableNameFromInsert(sql: string): string | null {
		const match = sql.match(/INSERT\s+INTO\s+(\w+)/i);
		return match ? match[1] : null;
	}

	/**
	 * Libère une connexion vers le pool
	 */
	private releaseConnection(connection: DbSqlite): void {
		this.connectionPool.push(connection);
	}
}
