import type { Database } from "sqlite";

export type MigrationFn = (db: Database) => Promise<void> | void;
