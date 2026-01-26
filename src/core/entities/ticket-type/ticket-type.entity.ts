import type { Entity } from "../entity.type.ts";
import type { TicketTypeColorEnum } from "./ticket-type-color.enum.ts";

export type TicketType = Entity & {
	color: TicketTypeColorEnum;
	name: string;
}
