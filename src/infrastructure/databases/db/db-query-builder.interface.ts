import type { Value } from "./types.ts";

export interface DbQueryBuilderInterface {
	table(name: string): this;
	select(...cols: string[]): this;
	where(column: string, operator: string, value: Value): this;
	limit(n: number): this;
	offset(n: number): this;
	insert(row: Record<string, Value> | Record<string, Value>[]): this;
	update(data: Record<string, Value>): this;
	delete(): this;
	toSql(): { sql: string; params: Value[] };
	execute(): Promise<any>;
}
