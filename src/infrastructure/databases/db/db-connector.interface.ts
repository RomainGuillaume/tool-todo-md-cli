export interface DbConnectorInterface<Db, DbOptions> {
	initialize(options: DbOptions): this;
	query<T>(query: string, params?: unknown[]): Promise<T[]>;
	first<T>(query: string, params?: unknown[]): Promise<T | null>;
	insert(query: string, params?: unknown[]): Promise<number>;
	insertAndReturn<T>(query: string, params?: unknown[]): Promise<T | null>;
	update(query: string, params?: unknown[]): Promise<number>;
	delete(query: string, params?: unknown[]): Promise<number>;
	batch(queries: Array<{ query: string; params?: unknown[] }>): Promise<void>;
	healthCheck(): Promise<boolean>;
	destroy(): Promise<void>;
	createTableIfNotExists(tableName: string, schema: string): Promise<void>;
	dropTableIfExists(tableName: string): Promise<void>;
	getConnection(): Promise<Db>;
}
