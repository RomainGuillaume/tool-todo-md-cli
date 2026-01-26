export enum exceptionMatriceEnum {
	SYSTEM = "SYSTEM",
	AUTHENTIFICATION = "AUTHENTIFICATION",
	AUTHORISATION = "AUTHORISATION",
	VALIDATION = "VALIDATION",
	RESSOURCE = "RESSOURCE",
	TICKET_TYPE = "TICKET_TYPE",
}

export const exceptionMatrice: Record<exceptionMatriceEnum, number> = (() => {
	const matrice: any = {};

	let count: number = 0;

	for (const key of Object.keys(exceptionMatriceEnum)) {
		matrice[key] = count;

		count += 1000;
	}

	return matrice;
})();
