export type Value = string | number | boolean | null | Uint8Array;

export interface QueryResult {
	rows?: unknown[][];
	rowCount?: number;
}

export interface Connector {
	execute(sql: string, params?: Value[]): Promise<QueryResult>;
	query(sql: string, params?: Value[]): Promise<unknown[][]>;
	close(): Promise<void>;
}
