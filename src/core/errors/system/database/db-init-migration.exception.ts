import type { Message } from "../../../messages/message.type.ts";
import { messages } from "../../../messages/messages.ts";
import { exceptionMatrice } from "../../exception.matrice.ts";
import { Exception } from "../../exception.ts";

/**
 * class DbInitMigrationException
 */
export class DbInitMigrationException extends Exception {
	public get code(): number {
		return exceptionMatrice.SYSTEM + 201;
	}

	public get response(): Message {
		return messages.SYSTEM.EXCEPTION.DB.MIGRATION_FAILURE;
	}
}
