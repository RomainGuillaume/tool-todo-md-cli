import type { Message } from "../../messages/message.type.ts";
import { messages } from "../../messages/messages.ts";
import { exceptionMatrice } from "../exception.matrice.ts";
import { Exception } from "../exception.ts";

/**
 * class UnknownException
 */
export class UnknownException extends Exception {
	public get code(): number {
		return exceptionMatrice.SYSTEM + 1;
	}

	public get response(): Message {
		return messages.SYSTEM.EXCEPTION.UNKNOWN;
	}
}
