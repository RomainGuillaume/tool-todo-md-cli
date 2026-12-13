import { AppError } from "../exception.js";
import { ExceptionMatriceEnum, exceptionMatrice } from "../exception.matrice.js";

export class DeletationFailureException extends AppError {
	public constructor(resource: string, id: string | number) {
		super(
			`The deletation of the resource "${resource}" with id "${id}" had failed`,
			exceptionMatrice[ExceptionMatriceEnum.RESSOURCE] + 300,
			500,
		);
		this.name = "DeletationFailureException";
	}
}
