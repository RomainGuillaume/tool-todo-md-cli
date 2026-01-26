import type { MigrationFn } from "../types/migration-fn.type.ts";

export type MigrationFile = {
	up: MigrationFn;
	down: MigrationFn;
};
