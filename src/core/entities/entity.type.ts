import type { Id } from "../data/id.type.js";

export type Entity = {
	id: Id;
	createdAt: Date;
	updatedAt: Date;
};
