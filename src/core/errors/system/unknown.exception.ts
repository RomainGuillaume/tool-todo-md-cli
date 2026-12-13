import { AppError } from "../exception.js";
import { ExceptionMatriceEnum, exceptionMatrice } from "../exception.matrice.js";

export class UnknownException extends AppError {
	public constructor(error?: unknown) {
		super(
			error && typeof error.toString === "function" ? error.toString() : String(error),
			exceptionMatrice[ExceptionMatriceEnum.SYSTEM],
			500,
		);
		this.name = "UnknownException";
	}
}
