import { AppError } from "../exception.js";
import { ExceptionMatriceEnum, exceptionMatrice } from "../exception.matrice.js";

export class UpdateFailureException extends AppError {
	public constructor(resource: string, id: string | number) {
		super(
			`The update of the resource "${resource}" with id "${id}" had failed`,
			exceptionMatrice[ExceptionMatriceEnum.RESSOURCE] + 200,
			500,
		);
		this.name = "UpdateFailureException";
	}
}
