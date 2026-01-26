import type { Connector } from "./types.ts";
import { QueryBuilder } from "./querybuilder.ts";

/**
 * class Client
 */
export class Client {
	private connector: Connector;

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
	public table(name: string) {
		return new QueryBuilder(this.connector).table(name);
	}

	/**
	 *
	 * @param connector
	 */
	public raw() {
		return this.connector;
	}
}
