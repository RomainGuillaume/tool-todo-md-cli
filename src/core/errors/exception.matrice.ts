export enum ExceptionMatriceEnum {
	SYSTEM = "SYSTEM",
	AUTHENTIFICATION = "AUTHENTIFICATION",
	AUTHORISATION = "AUTHORISATION",
	VALIDATION = "VALIDATION",
	RESSOURCE = "RESSOURCE",
	TICKET_TYPE = "TICKET_TYPE",
}

export const exceptionMatrice: Record<ExceptionMatriceEnum, number> = (() => {
	const matrice: Record<string, number> = {};

	let count = 0;

	for (const key of Object.keys(ExceptionMatriceEnum)) {
		matrice[key] = count;
		count += 1000;
	}

	return matrice as Record<ExceptionMatriceEnum, number>;
})();
