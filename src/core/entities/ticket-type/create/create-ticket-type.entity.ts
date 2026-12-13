import type { TicketTypeColorEnum } from "../ticket-type-color.enum.js";

export type CreateTicketType = {
	color: TicketTypeColorEnum;
	name: string;
};
