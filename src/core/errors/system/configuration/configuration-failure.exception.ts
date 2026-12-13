import { AppError } from "../../exception.js";
import { ExceptionMatriceEnum, exceptionMatrice } from "../../exception.matrice.js";

export class ConfigurationFailureException extends AppError {
	public constructor(error?: string) {
		super(
			`Error initializing configuration: ${error ?? "unknown"}`,
			exceptionMatrice[ExceptionMatriceEnum.SYSTEM] + 200,
			500,
		);
		this.name = "ConfigurationFailureException";
	}
}
