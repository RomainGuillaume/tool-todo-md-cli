import type { Model } from "../model.type.ts";

export const ticketFieldTableName: string = "ticket_field";

export type TicketFieldModel = Model & {
	type: number;
	name: string;
	label: string;
	required: boolean;
	content: string;
	ticket_type_id?: number | null;
};
