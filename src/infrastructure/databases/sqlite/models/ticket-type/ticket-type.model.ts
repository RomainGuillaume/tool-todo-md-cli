export const ticketTypeTableName: string = "ticket_type";

export type TicketTypeModel = {
	id?: number;
	name: string | null;
	color: "red" | "orange" | "yellow" | "green" | "blue" | "purple" | "brown" | "white" | "black" | null;
	created_at?: Date | string;
	updated_at?: Date | string;
};
