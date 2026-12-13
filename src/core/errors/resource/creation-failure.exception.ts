import { AppError } from "../exception.js";
import { ExceptionMatriceEnum, exceptionMatrice } from "../exception.matrice.js";

export class CreationFailureException extends AppError {
	public constructor(resource: string) {
		super(
			`The creation of the resource "${resource}" had failed`,
			exceptionMatrice[ExceptionMatriceEnum.RESSOURCE] + 100,
			500,
		);
		this.name = "CreationFailureException";
	}
}
