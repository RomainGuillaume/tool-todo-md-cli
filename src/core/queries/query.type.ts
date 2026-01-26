export type ComparisonOperators<T> = {
	$eq?: T;
	$ne?: T;
	$gt?: T;
	$gte?: T;
	$lt?: T;
	$lte?: T;
	$in?: T[];
	$nin?: T[];
	$like?: string;
	$ilike?: string;
	$isNull?: boolean;
};

export type ArrayOperators<T> = {
	$contains?: T[];
	$containedBy?: T[];
	$overlap?: T[];
	$any?: T[];
	$all?: T[];
};

export type JsonOperators = {
	$jsonContains?: Record<PropertyKey, unknown>;
	$jsonHasKey?: string;
	$jsonHasKeys?: string[];
};

export type FieldOperators<T> = ComparisonOperators<T> &
	(T extends Record<PropertyKey, unknown>[]
		? ArrayOperators<T extends (infer U)[] ? U : never>
		: Record<PropertyKey, unknown>) &
	(T extends object ? JsonOperators : Record<PropertyKey, unknown>);

export type FieldFilter<T> = T | FieldOperators<T>;

export type LogicalOperators<T> = {
	$and?: WhereClause<T>[];
	$or?: WhereClause<T>[];
	$not?: WhereClause<T>;
};

export type WhereClause<T> = {
	[K in keyof T]?: FieldFilter<T[K]>;
} & LogicalOperators<T>;

export type SortDirection = "ASC" | "DESC" | "asc" | "desc";

export type Order<T> = {
	$order?: { [K in keyof T]?: SortDirection };
};

export type Pagination = {
	$limit?: number;
	$page?: number;
};

export type FieldSelection<T> = {
	$fields?: (keyof T)[];
};

export type Query<T> = Pagination & FieldSelection<T> & Order<T> & WhereClause<T>;
