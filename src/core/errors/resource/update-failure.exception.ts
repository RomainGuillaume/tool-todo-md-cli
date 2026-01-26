import type { Message } from "../../messages/message.type.ts";
import { messages } from "../../messages/messages.ts";
import { exceptionMatrice } from "../exception.matrice.ts";
import { Exception } from "../exception.ts";

/**
 * class UpdateFailureException
 */
export class UpdateFailureException extends Exception {
	public get code(): number {
		return exceptionMatrice.RESSOURCE + 3;
	}

	public get response(): Message {
		return messages.RESOURCE.EXCEPTION.UPDATED;
	}
}
