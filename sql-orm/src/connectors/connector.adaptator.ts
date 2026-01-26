import type { TransactionAdaptator } from "./transaction.adaptator.ts";

export interface ConnectorAdaptator {
	initialize(): this;
	query<T = any>(sql: string, params?: any[]): Promise<T[]>;
	first<T = any>(sql: string, params?: any[]): Promise<T | null>;
	insert(sql: string, params?: any[]): Promise<number>;
	insertAndReturn<T = any>(sql: string, params?: any[]): Promise<T | null>;
	update(sql: string, params?: any[]): Promise<number>;
	delete(sql: string, params?: any[]): Promise<number>;
	transaction<T>(callback: (trx: TransactionAdaptator) => Promise<T>): Promise<T>;
	batch(queries: Array<{ sql: string; params?: any[] }>): Promise<void>;
	healthCheck(): Promise<boolean>;
	destroy(): Promise<void>;
	createTableIfNotExists(tableName: string, schema: string): Promise<void>;
	dropTableIfExists(tableName: string): Promise<void>;
}
