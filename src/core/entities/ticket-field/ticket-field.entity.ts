import type { Id } from "../../data/id.type.js";
import type { Entity } from "../entity.type.js";
import type { TicketTypeContent } from "./ticket-field-content.type";
import type { TicketFieldTypeEnum } from "./ticket-field-type.enum";

export type TicketField = Entity & {
	type: TicketFieldTypeEnum;
	name: string;
	label: string;
	required: boolean;
	content: TicketTypeContent;
	ticketTypeId: Id | null;
};
