export type DbSqliteClientOptions = {
	connection: {
		filename: string;
	};
	migrations: {
		directory: string;
	};
};
