import type { TicketTypeColorEnum } from "../ticket-type-color.enum.ts";

export type CreateTicketType = {
	color: TicketTypeColorEnum;
	name: string;
};
