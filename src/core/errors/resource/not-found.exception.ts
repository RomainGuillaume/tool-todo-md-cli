import { AppError } from "../exception.js";
import { ExceptionMatriceEnum, exceptionMatrice } from "../exception.matrice.js";

export class NotFoundException extends AppError {
	public constructor(resource: string, id: string | number) {
		super(
			`The resource "${resource}" with id "${id}" could not be found`,
			exceptionMatrice[ExceptionMatriceEnum.RESSOURCE],
			404,
		);
		this.name = "NotFoundException";
	}
}
