export interface DbMigratorInterface {
	up(): Promise<this>;
	down(): Promise<this>;
}
