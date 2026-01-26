import type { DbConnectorInterface } from "./db-connector.interface.ts";
import type { DbMigratorInterface } from "./db-migrator.interface.ts";
import type { DbQueryBuilderInterface } from "./db-query-builder.interface.ts";

export interface DbClientInteface<Db, DbOptions> {
	readonly options: DbOptions;
	readonly connector: DbConnectorInterface<Db, DbOptions>;
	readonly migrate: DbMigratorInterface;
	readonly query: DbQueryBuilderInterface;
}
