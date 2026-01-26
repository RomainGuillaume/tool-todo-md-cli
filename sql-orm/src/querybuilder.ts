import type { Connector, Value } from "./types.ts";

type WhereClause = { column: string; operator: string; value: Value };

/**
 * class QueryBuilder
 */
export class QueryBuilder {
	private connector: Connector;
	private _table = "";
	private _select: string[] = [];
	private _wheres: WhereClause[] = [];
	private _limit?: number;
	private _offset?: number;
	private _insertRows: Record<string, Value>[] = [];
	private _updateData: Record<string, Value> | null = null;
	private _mode: "select" | "insert" | "update" | "delete" = "select";

	/**
	 *
	 * @param connector
	 */
	public constructor(connector: Connector) {
		this.connector = connector;
	}

	/**
	 *
	 * @param connector
	 */
	public table(name: string): this {
		this._table = name;
		return this;
	}

	/**
	 *
	 * @param connector
	 */
	public select(...cols: string[]): this {
		this._mode = "select";
		this._select = cols.length ? cols : ["*"];
		return this;
	}

	/**
	 *
	 * @param connector
	 */
	public where(column: string, operator: string, value: Value): this {
		this._wheres.push({ column, operator, value });
		return this;
	}

	/**
	 *
	 * @param connector
	 */
	public limit(n: number): this {
		this._limit = n;
		return this;
	}

	/**
	 *
	 * @param connector
	 */
	public offset(n: number): this {
		this._offset = n;
		return this;
	}

	/**
	 *
	 * @param connector
	 */
	public insert(row: Record<string, Value> | Record<string, Value>[]): this {
		this._mode = "insert";
		this._insertRows = Array.isArray(row) ? row : [row];
		return this;
	}

	/**
	 *
	 * @param connector
	 */
	public update(data: Record<string, Value>): this {
		this._mode = "update";
		this._updateData = data;
		return this;
	}

	/**
	 *
	 * @param connector
	 */
	public delete(): this {
		this._mode = "delete";
		return this;
	}

	/**
	 *
	 * @param connector
	 */
	public toSql(): { sql: string; params: Value[] } {
		const params: Value[] = [];

		if (!this._table) throw new Error("No table specified");

		if (this._mode === "select") {
			const cols = this._select.length ? this._select.join(", ") : "*";

			let sql = `SELECT ${cols} FROM ${this._table}`;

			sql += this.buildWhereClause(params);

			if (this._limit !== undefined) {
				sql += ` LIMIT ${this._limit}`;
			}

			if (this._offset !== undefined) {
				sql += ` OFFSET ${this._offset}`;
			}

			return { sql, params };
		}

		if (this._mode === "insert") {
			if (!this._insertRows.length) throw new Error("No rows to insert");

			const keys = Object.keys(this._insertRows[0]),
				placeholders = keys.map(() => "?").join(", "),
				columns = keys.join(", "),
				allValues: Value[] = [],
				valuesSql = this._insertRows
					.map((r) => {
						keys.forEach((k) => allValues.push(r[k]));
						return `(${placeholders})`;
					})
					.join(", ");

			const sql = `INSERT INTO ${this._table} (${columns}) VALUES ${valuesSql}`;

			return { sql, params: allValues };
		}

		if (this._mode === "update") {
			if (!this._updateData) throw new Error("No update data");

			const keys = Object.keys(this._updateData);
			const setParts = keys.map((k) => {
				params.push(this._updateData![k]);
				return `${k} = ?`;
			});

			let sql = `UPDATE ${this._table} SET ${setParts.join(", ")}`;

			sql += this.buildWhereClause(params);

			return { sql, params };
		}

		if (this._mode === "delete") {
			let sql = `DELETE FROM ${this._table}`;

			sql += this.buildWhereClause(params);

			return { sql, params };
		}

		throw new Error("Unsupported query mode");
	}

	/**
	 *
	 * @param connector
	 */
	public async execute() {
		const { sql, params } = this.toSql();

		if (this._mode === "select") {
			const rows = await this.connector.query(sql, params);
			return rows;
		} else {
			await this.connector.execute(sql, params);
			return { ok: true };
		}
	}

	/**
	 *
	 * @param params
	 * @returns
	 */
	private buildWhereClause(params: Value[]): string {
		if (!this._wheres.length) return "";

		const parts = this._wheres.map((w) => {
			params.push(w.value);
			return `${w.column} ${w.operator} ?`;
		});

		return ` WHERE ${parts.join(" AND ")}`;
	}
}
