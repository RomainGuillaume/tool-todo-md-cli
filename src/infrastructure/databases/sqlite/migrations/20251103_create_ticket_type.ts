import type { Database } from "sqlite";
import { ticketTypeTableName } from "../models/ticket-type/ticket-type.model.ts";

/**
 *
 * @param db
 */
export function up(db: Database): void {
	db.exec(`
		CREATE TABLE IF NOT EXISTS ${ticketTypeTableName} (
			id INTEGER PRIMARY KEY AUTOINCREMENT UNIQUE,
			name TEXT,
			color TEXT,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
		);`);
}

/**
 *
 * @param db
 */
export function down(db: Database): void {
	db.exec(`DROP TABLE ${ticketTypeTableName};`);
}
