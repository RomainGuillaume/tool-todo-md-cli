import type { Knex as KnexType } from "knex";
import { ticketFieldTableName } from "../models/ticket-field/ticket-field.model";
import { ticketTypeTableName } from "../models/ticket-type/ticket-type.model";

export async function up(knex: KnexType): Promise<void> {
	await knex.schema.raw(
		`CREATE TABLE IF NOT EXISTS ${ticketFieldTableName} (
			id INTEGER PRIMARY KEY AUTOINCREMENT UNIQUE,
			type INTEGER,
			name TEXT UNIQUE,
			label TEXT DEFAULT '',
			content TEXT DEFAULT '{}',
			required BOOLEAN DEFAULT 0,
			ticket_type_id INTEGER DEFAULT NULL,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY (ticket_type_id) REFERENCES ${ticketTypeTableName}(id) ON DELETE CASCADE ON UPDATE CASCADE
		)`,
	);
}

export async function down(knex: KnexType): Promise<void> {
	await knex.schema.dropTable(ticketFieldTableName);
}
