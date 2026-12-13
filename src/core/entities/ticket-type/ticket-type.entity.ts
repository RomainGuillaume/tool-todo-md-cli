import type { Entity } from "../entity.type.js";
import type { TicketTypeColorEnum } from "./ticket-type-color.enum";

export type TicketType = Entity & {
	color: TicketTypeColorEnum;
	name: string;
};
