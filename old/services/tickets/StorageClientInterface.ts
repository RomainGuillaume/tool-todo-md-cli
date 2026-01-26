export interface StorageClientInterface<
	T extends Record<string, unknown> = Record<string, unknown>
> {
	get<K extends keyof T>(key: K): T[K];
	set<K extends keyof T>(key: K, value: T[K]): void;
	delete<K extends keyof T>(key: K): void;
	all(): T;
}
