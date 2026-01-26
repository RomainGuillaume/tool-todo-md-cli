import type { RowObject } from "https://deno.land/x/sqlite@v3.9.1/mod.ts";

export interface TransactionAdaptator {
	query<T extends RowObject>(sql: string, params?: any[]): Promise<T[]>;
	first<T extends RowObject>(sql: string, params?: any[]): Promise<T | null>;
}
