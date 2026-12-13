import { AppError } from "../../exception.js";
import { ExceptionMatriceEnum, exceptionMatrice } from "../../exception.matrice.js";

export class DbNotInitializedException extends AppError {
	public constructor() {
		super(
			"Database client not initialized. Ensure the database is ready before running the command.",
			exceptionMatrice[ExceptionMatriceEnum.SYSTEM] + 200,
			500,
		);
		this.name = "DbNotInitializedException";
	}
}
