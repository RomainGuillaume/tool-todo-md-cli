import type { Knex as KnexType } from "knex";
import { ticketTypeTableName } from "../models/ticket-type/ticket-type.model";

export async function up(knex: KnexType): Promise<void> {
	await knex.schema.raw(
		`CREATE TABLE IF NOT EXISTS ${ticketTypeTableName} (
			id INTEGER PRIMARY KEY AUTOINCREMENT UNIQUE,
			name TEXT,
			color TEXT,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
		)`,
	);
}

export async function down(knex: KnexType): Promise<void> {
	await knex.schema.dropTable(ticketTypeTableName);
}
