import type { Message } from "../../../messages/message.type.ts";
import { messages } from "../../../messages/messages.ts";
import { exceptionMatrice } from "../../exception.matrice.ts";
import { Exception } from "../../exception.ts";

/**
 * class DbInitFailureException
 */
export class DbInitFailureException extends Exception {
	public get code(): number {
		return exceptionMatrice.SYSTEM + 200;
	}

	public get response(): Message {
		return messages.SYSTEM.EXCEPTION.DB.INIT_FAILURE;
	}
}
