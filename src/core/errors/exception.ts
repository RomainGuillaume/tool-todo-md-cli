import type { Message } from "../messages/message.type.ts";

/**
 * class Exception
 */
export abstract class Exception extends Error {
	public abstract readonly code: number;
	public abstract readonly response: Message;
	public readonly timestamp: string;

	/**
	 *
	 */
	public constructor(...args: unknown[]) {
		super();
		this.name = this.constructor.name;
		this.timestamp = new Date().toISOString();
		this.message = this.interpolate(...args);
	}

	/**
	 *
	 * @returns
	 */
	public toObject(): Record<string, string | number | undefined> {
		return {
			code: this.code,
			name: this.name,
			message: this.message,
			timestamp: this.timestamp,
			stack: this.stack,
		};
	}

	/**
	 *
	 * @returns
	 */
	public override toString(): string {
		return `[${this.code.toString().padStart(4, "0")}] [${this.name}:${this.timestamp}] ${this.message} : \n ${
			this.stack
		}`;
	}

	/**
	 *
	 * @param args
	 * @returns
	 */
	protected interpolate(...args: unknown[]): string {
		return typeof this.response === "string" ? this.response : this.response(...args);
	}
}
