import { Client, SqliteConnector, Migrator } from "../mod.ts";

const connector = new SqliteConnector(":memory:");
const client = new Client(connector);

await connector.execute(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, age INTEGER)`);

await client.table("users").insert({ name: "Alice", age: 30 }).execute();
await client
	.table("users")
	.insert([
		{ name: "Bob", age: 25 },
		{ name: "Eve", age: 40 },
	])
	.execute();

const rows = await client.table("users").select("id", "name", "age").where("age", ">", 26).execute();

console.log("Rows:", rows);

await client.table("users").where("name", "=", "Bob").update({ age: 26 }).execute();
await client.table("users").where("name", "=", "Eve").delete().execute();

await connector.close();
