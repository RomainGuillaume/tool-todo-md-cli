import type { Model } from "../model.type.ts";

export const ticketTypeTableName: string = "ticket_type";

export type TicketTypeModel = Model & {
	name: string;
	color: "red" | "orange" | "yellow" | "green" | "blue" | "purple" | "brown" | "white" | "black";
};
