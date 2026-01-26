import { assertEquals } from "https://deno.land/std@0.201.0/testing/asserts.ts";
import { SqliteConnector } from "../src/connectors/sqlite/sqlite.connector.ts";
import { Migrator } from "../src/migrator.ts";
import { ensureDir, writeTextFile } from "https://deno.land/std/fs/mod.ts";

Deno.test("migrator applies .sql files", async () => {
	const dbfile = "./migrator_tmp.db";
	const migrationsDir = "./migrations_test";
	try {
		await ensureDir(migrationsDir);
		await writeTextFile(
			`${migrationsDir}/001_create_test_table.sql`,
			`CREATE TABLE test_mig (id INTEGER PRIMARY KEY, val TEXT);`
		);

		const connector = new SqliteConnector(dbfile);
		const migrator = new Migrator(connector, migrationsDir);

		await migrator.runPending();

		const rows = await connector.query("SELECT name FROM sqlite_master WHERE type='table' AND name='test_mig'");
		assertEquals(rows.length, 1);

		await connector.close();
	} finally {
		try {
			Deno.removeSync(dbfile);
		} catch {}
		try {
			for await (const f of Deno.readDir("./migrations_test")) {
				Deno.removeSync("./migrations_test/" + f.name);
			}
			Deno.removeSync("./migrations_test");
		} catch {}
	}
});
