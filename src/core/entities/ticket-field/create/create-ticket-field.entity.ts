import type { Id } from "../../../data/id.type.js";
import type { TicketTypeContent } from "../ticket-field-content.type.js";
import type { TicketFieldTypeEnum } from "../ticket-field-type.enum.js";

export type CreateTicketField = {
	type: TicketFieldTypeEnum;
	name?: string;
	label: string;
	required?: boolean;
	content?: TicketTypeContent;
	ticketTypeId?: Id | null;
};
