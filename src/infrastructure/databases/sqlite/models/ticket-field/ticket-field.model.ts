export const ticketFieldTableName: string = "ticket_field";

export type TicketFieldModel = {
	id?: number;
	type: number | null;
	name: string | null;
	label: string;
	content: string;
	required: boolean;
	ticket_type_id?: number | null;
	created_at?: Date | string;
	updated_at?: Date | string;
};
