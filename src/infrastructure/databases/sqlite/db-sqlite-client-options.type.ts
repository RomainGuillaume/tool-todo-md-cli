export type DbSqliteClientOptions = {
	connection: {
		filename: string;
	};
	migrations: {
		directory: string;
	};
	pool: {
		min: number;
		max: number;
	};
};
