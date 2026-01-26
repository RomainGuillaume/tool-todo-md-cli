import { DB } from "./deps.ts";
import { SQLiteTransaction } from "./sqlite.transaction.ts";
import type { ILogger } from "../../logger.interface.ts";
import type { SQLiteConfig } from "./sqlite.config.ts";

/**
 * class SQLiteConnector
 */
export class SQLiteConnector {
	private readonly defaultMaxPool: number = 5;
	private readonly defaultMinPool: number = 1;
	private db: DB | null = null;
	private connections: DB[] = [];
	private connectionPool: DB[] = [];
	private isInitialized = false;

	/**
	 *
	 * @param logger
	 * @param config
	 */
	public constructor(private readonly logger: ILogger, private readonly config: SQLiteConfig) {}

	/**
	 * Initialise la connexion et le pool
	 */
	public initialize(): this {
		if (this.isInitialized) {
			try {
				this.db = new DB(this.config.connection.filename);

				const minPoolSize: number = this.config.pool?.min || this.defaultMinPool;

				for (let i = 0; i < minPoolSize; i++) {
					const connection = new DB(this.config.connection.filename);

					this.connections.push(connection);
					this.connectionPool.push(connection);
				}

				this.isInitialized = true;

				this.logger.debug(`✅ SQLite connecté: ${this.config.connection.filename}`);
				this.logger.debug(`📊 Pool initialisé avec ${this.connectionPool.length} connexions`);
			} catch (e: unknown) {
				this.logger.error("❌ Erreur d'initialisation SQLite:", e);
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
		let connection: DB | undefined;

		try {
			connection = await this.getConnection();

			this.logger.debug(`🔍 SQL: ${sql}`);

			if (params.length > 0) {
				this.logger.debug(`📊 Params:`, params);
			}

			const query = connection.prepareQuery(sql),
				results: T[] = [];

			if (sql.trim().toUpperCase().startsWith("SELECT")) {
				for (const row of query.iter(params)) {
					const obj: any = {};

					for (let i = 0; i < query.columns().length; i++) {
						const column = query.columns()[i];
						obj[column.name] = row[i];
					}

					results.push(obj as T);
				}
			} else {
				query.execute(params);

				if (sql.trim().toUpperCase().startsWith("INSERT")) {
					const lastIdResult = connection.prepareQuery("SELECT last_insert_rowid() as id"),
						lastId = lastIdResult.firstEntry();

					if (lastId) {
						results.push({ id: lastId[0] } as T);
					}
				}
			}

			query.finalize();

			return results;
		} catch (e: unknown) {
			const message: string =
				typeof e === "object" && e !== null && "message" in e && typeof e.message === "string"
					? e.message
					: `${e}`;

			this.logger.error(`❌ Erreur SQL: ${message}`);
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

		// Pour SQLite, on retourne le nombre de lignes modifiées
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

		// Retourne le nombre de lignes supprimées
		const result = await this.query<{ changes: number }>("SELECT changes() as changes");
		return result[0]?.changes || 0;
	}

	/**
	 * Démarre une transaction
	 */
	public async transaction<T>(callback: (trx: SQLiteTransaction) => Promise<T>): Promise<T> {
		let connection: DB | undefined;

		try {
			connection = await this.getConnection();

			// Démarre la transaction
			connection.execute("BEGIN TRANSACTION");

			const trx = new SQLiteTransaction(connection, this.config.debug);
			const result = await callback(trx);

			// Valide la transaction
			connection.execute("COMMIT");

			return result;
		} catch (error) {
			// Annule la transaction en cas d'erreur
			if (connection) {
				connection.execute("ROLLBACK");
			}
			console.error("❌ Erreur de transaction:", error);
			throw error;
		} finally {
			if (connection) {
				this.releaseConnection(connection);
			}
		}
	}

	/**
	 * Exécute plusieurs requêtes en batch
	 */
	public async batch(queries: Array<{ sql: string; params?: any[] }>): Promise<void> {
		let connection: DB | undefined;

		try {
			connection = await this.getConnection();

			connection.execute("BEGIN TRANSACTION");

			for (const query of queries) {
				const stmt = connection.prepareQuery(query.sql);
				stmt.execute(query.params || []);
				stmt.finalize();
			}

			connection.execute("COMMIT");
		} catch (error) {
			if (connection) {
				connection.execute("ROLLBACK");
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

			if (this.config.debug) {
				console.log("✅ Toutes les connexions SQLite ont été fermées");
			}
		} catch (error) {
			console.error("❌ Erreur lors de la fermeture des connexions:", error);
			throw error;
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
	private releaseConnection(connection: DB): void {
		this.connectionPool.push(connection);
	}

	/**
	 * Récupère une connexion du pool
	 */
	private async getConnection(): Promise<DB> {
		if (!this.isInitialized) {
			await this.initialize();
		}

		if (this.connectionPool.length > 0) {
			return this.connectionPool.pop()!;
		}

		// Crée une nouvelle connexion si le pool est vide
		const maxPoolSize = this.config.pool?.max || 5;
		if (this.connections.length < maxPoolSize) {
			const connection = new DB(this.config.connection.filename);
			this.connections.push(connection);
			return connection;
		}

		throw new Error("Pool de connexions épuisé");
	}
}

/**
 * Factory pour créer une instance SQLiteConnector
 */
export function knex(logger: ILogger, config: SQLiteConfig): SQLiteConnector {
	return new SQLiteConnector(logger, config);
}

// Export par défaut pour compatibilité avec Knex.js
export default knex;
