export interface IMigration {
	id: number;
	name: string;
	run_at: Date;
}
