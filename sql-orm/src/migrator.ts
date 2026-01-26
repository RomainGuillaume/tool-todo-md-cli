import type { Connector } from "./types.ts";
import { ensureDir } from "https://deno.land/std/fs/mod.ts";

/**
 * class Migrator
 */
export class Migrator {
	private connector: Connector;
	private migrationsPath: string;

	/**
	 *
	 * @param connector
	 * @param migrationsPath
	 */
	public constructor(connector: Connector, migrationsPath = "./migrations") {
		this.connector = connector;
		this.migrationsPath = migrationsPath;
	}

	/**
	 *
	 * @returns
	 */
	public async appliedMigrations(): Promise<Set<string>> {
		await this.ensureMigrationsTable();
		// On sqlite simple query
		const rows = await this.connector.query(`SELECT id FROM _migrations`);
		return new Set(rows.map((r) => String(r[0])));
	}

	/**
	 *
	 * @returns
	 */
	public async runPending() {
		await ensureDir(this.migrationsPath);

		const applied = await this.appliedMigrations();

		for await (const d of Deno.readDir(this.migrationsPath)) {
			if (!d.isFile) continue;

			if (!d.name.endsWith(".sql")) continue;

			const id = d.name;

			if (applied.has(id)) continue;

			const sql = await Deno.readTextFile(`${this.migrationsPath}/${id}`);

			await this.connector.execute("BEGIN;");

			try {
				await this.connector.execute(sql);

				await this.connector.execute(`INSERT INTO _migrations (id, run_on) VALUES (?, datetime('now'))`, [id]);

				await this.connector.execute("COMMIT;");

				console.log(`Migration ${id} applied`);
			} catch (err) {
				await this.connector.execute("ROLLBACK;");

				throw err;
			}
		}
	}

	/**
	 *
	 */
	private async ensureMigrationsTable() {
		const sql = `CREATE TABLE IF NOT EXISTS _migrations (id TEXT PRIMARY KEY, run_on TEXT)`;

		await this.connector.execute(sql);
	}
}
