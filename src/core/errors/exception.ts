export class AppError extends Error {
	public readonly code: number;
	public readonly statusCode: number;

	public constructor(message: string, code: number = 500, statusCode: number = 500) {
		super(message);
		this.name = "AppError";
		this.code = code;
		this.statusCode = statusCode;
		Error.captureStackTrace(this, this.constructor);
	}
}
