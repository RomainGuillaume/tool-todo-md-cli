import type { Database } from "sqlite";
import { ticketFieldTableName } from "../models/ticket-field/ticket-field.model.ts";
import { ticketTypeTableName } from "../models/ticket-type/ticket-type.model.ts";

/**
 *
 * @param db
 */
export function up(db: Database): void {
	db.exec(`
		CREATE TABLE IF NOT EXISTS ${ticketFieldTableName} (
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
		);`);
}

/**
 *
 * @param db
 */
export function down(db: Database): void {
	db.exec(`DROP TABLE ${ticketFieldTableName};`);
}
