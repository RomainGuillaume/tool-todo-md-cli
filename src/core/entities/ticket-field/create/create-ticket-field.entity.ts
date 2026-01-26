import type { Id } from "../../../data/id.type.ts";
import type { TicketTypeContent } from "../ticket-field-content.type.ts";
import type { TicketFieldTypeEnum } from "../ticket-field-type.enum.ts";

export type CreateTicketField = {
	type: TicketFieldTypeEnum;
	name?: string;
	label: string;
	required?: boolean;
	content?: TicketTypeContent;
	ticketTypeId?: Id | null;
};
