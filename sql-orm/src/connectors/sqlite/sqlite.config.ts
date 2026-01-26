export interface SQLiteConfig {
	client: "sqlite3";
	connection: {
		filename: string;
		debug?: boolean;
	};
	useNullAsDefault?: boolean;
	debug?: boolean;
	pool?: {
		max?: number;
		min?: number;
		idleTimeoutMillis?: number;
	};
}
