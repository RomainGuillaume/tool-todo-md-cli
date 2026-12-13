import { AppError } from "../../exception.js";
import { ExceptionMatriceEnum, exceptionMatrice } from "../../exception.matrice.js";

export class DbInitMigrationException extends AppError {
	public constructor(error?: unknown) {
		super(
			`Error initializing migrations: ${error && typeof error.toString === "function" ? error.toString() : String(error)}`,
			exceptionMatrice[ExceptionMatriceEnum.SYSTEM] + 100,
			500,
		);
		this.name = "DbInitMigrationException";
	}
}
