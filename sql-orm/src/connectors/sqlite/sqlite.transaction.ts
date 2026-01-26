import type { RowObject } from "https://deno.land/x/sqlite@v3.9.1/mod.ts";
import type { DB } from "./deps.ts";

/**
 * Class SQLiteTransaction
 */
export class SQLiteTransaction {
	/**
	 *
	 * @param client
	 * @param debug
	 */
	public constructor(private readonly client: DB, private readonly debug?: boolean) {}

	/**
	 *
	 * @param sql
	 * @param params
	 * @returns
	 */
	public async query<T extends RowObject>(sql: string, params: any[] = []): Promise<T[]> {
		if (this.debug) {
			console.log(`🔍 [Transaction] SQL: ${sql}`);
			console.log(`📊 [Transaction] Params:`, params);
		}

		const result: T[] = await this.client.queryEntries<T>(sql, params);

		return result;
	}

	/**
	 *
	 * @param sql
	 * @param params
	 * @returns
	 */
	public async first<T extends RowObject>(sql: string, params: any[] = []): Promise<T | null> {
		const results = await this.query<T>(sql, params);

		return results[0] || null;
	}
}
