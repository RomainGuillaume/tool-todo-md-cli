export interface IUseCase<Response> {
	execute: (...args: any[]) => Response;
}
