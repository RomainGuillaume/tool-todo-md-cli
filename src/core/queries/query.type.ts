export type Query<T> = {
	$fields?: (keyof T)[] | undefined;
};
