import type { Id } from "../data/id.type.ts";

export type Entity = {
	id: Id;
	createdAt: Date;
	updatedAt: Date;
};
