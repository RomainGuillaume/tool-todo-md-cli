import type { CreateTicketField } from "../../../../../core/entities/ticket-field/create/create-ticket-field.entity.ts";
import type { TicketField } from "../../../../../core/entities/ticket-field/ticket-field.entity.ts";
import type { UpdateTicketField } from "../../../../../core/entities/ticket-field/update/update-ticket-field.entity.ts";
import type { TicketFieldModel } from "../../models/ticket-field/ticket-field.model.ts";
import type { Adaptator } from "../adaptator.type.ts";
import { sanitizeStringAdvanced } from "../../../../../utils/sanitizer.ts";

/**
 *
 * @param value
 * @returns
 */
export const createTicketFieldToPersistent: Adaptator<CreateTicketField, TicketFieldModel> = (
	value: CreateTicketField
): TicketFieldModel => {
	return {
		...value,
		name: typeof value.name === "string" ? value.name : sanitizeStringAdvanced(value.label),
		required: typeof value.required === "boolean" ? value.required : false,
		content: JSON.stringify(value.content),
		ticket_type_id: typeof value.ticketTypeId === "number" ? value.ticketTypeId : null,
	};
};

/**
 *
 * @param value
 * @returns
 */
export const updateTicketFieldToPersistent: Adaptator<UpdateTicketField, TicketFieldModel> = (
	value: UpdateTicketField
): TicketFieldModel => {
	return {
		type: value.type,
		name: sanitizeStringAdvanced(value.label),
		label: value.label,
		required: value.required,
		content: JSON.stringify(value.content),
		updated_at: new Date().toISOString(),
		ticket_type_id: typeof value.ticketTypeId === "number" ? value.ticketTypeId : null,
	};
};

/**
 *
 * @param value
 * @returns
 */
export const persistentToTicketField: Adaptator<TicketFieldModel, TicketField> = (
	value: TicketFieldModel
): TicketField => {
	return {
		id: value.id!,
		type: value.type,
		name: value.name,
		label: value.label,
		required: value.required,
		content: JSON.parse(value.content),
		ticketTypeId: typeof value.ticket_type_id === "number" ? value.ticket_type_id : null,
		createdAt: new Date(value.created_at!),
		updatedAt: new Date(value.created_at!),
	};
};
