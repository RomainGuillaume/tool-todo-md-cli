import { assertEquals } from "https://deno.land/std@0.201.0/testing/asserts.ts";
import { SqliteConnector } from "../src/connectors/sqlite/sqlite.connector.ts";
import { Client } from "../src/client.ts";

Deno.test("insert/select/update/delete basic flow", async () => {
	const dbfile = "./tests_tmp.db";

	try {
		const connector = new SqliteConnector(dbfile);
		const client = new Client(connector);

		await connector.execute(
			`CREATE TABLE IF NOT EXISTS people (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, age INTEGER)`
		);

		await client.table("people").insert({ name: "John", age: 20 }).execute();
		await client
			.table("people")
			.insert([
				{ name: "Jane", age: 21 },
				{ name: "Jake", age: 22 },
			])
			.execute();

		const rows = await client.table("people").select("name", "age").where("age", ">", 20).execute();

		const names = rows.map((r: unknown[]) => r[0]);
		assertEquals(names.includes("Jane"), true);
		assertEquals(names.includes("Jake"), true);

		await client.table("people").where("name", "=", "John").update({ age: 30 }).execute();
		const updated = await client.table("people").select("age").where("name", "=", "John").execute();
		assertEquals(Number(updated[0][0]) === 30, true);

		await client.table("people").where("name", "=", "Jake").delete().execute();
		const afterDel = await client.table("people").select("name").execute();
		const allNames = afterDel.map((r: unknown[]) => r[0]);
		assertEquals(allNames.includes("Jake"), false);

		await connector.close();
	} finally {
		try {
			Deno.removeSync("./tests_tmp.db");
		} catch {
			/* ignore */
		}
	}
});
