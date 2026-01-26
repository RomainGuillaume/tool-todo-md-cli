export interface ILogger<TContext = unknown> {
	debug(message: string, context?: TContext): void;
	info(message: string, context?: TContext): void;
	warn(message: string, context?: TContext): void;
	error(message: string | Error, context?: TContext): void;
	withContext(context: Partial<TContext>): ILogger<TContext>;
}
