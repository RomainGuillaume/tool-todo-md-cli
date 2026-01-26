import type { Adaptator } from "../adaptator.type.ts";
import type { CreateTicketType } from "../../../../../core/entities/ticket-type/create/create-ticket-type.entity.ts";
import type { TicketTypeModel } from "../../models/ticket-type/ticket-type.model.ts";
import type { UpdateTicketType } from "../../../../../core/entities/ticket-type/update/update-ticket-type.entity.ts";
import type { TicketType } from "../../../../../core/entities/ticket-type/ticket-type.entity.ts";
import type { TicketTypeColorEnum } from "../../../../../core/entities/ticket-type/ticket-type-color.enum.ts";

/**
 *
 * @param value
 * @returns
 */
export const createTicketTypeToPersistent: Adaptator<CreateTicketType, TicketTypeModel> = (
	value: CreateTicketType
): TicketTypeModel => {
	return { ...value };
};

/**
 *
 * @param value
 * @returns
 */
export const updateTicketTypeToPersistent: Adaptator<UpdateTicketType, TicketTypeModel> = (
	value: UpdateTicketType
): TicketTypeModel => {
	return {
		name: value.name,
		color: value.color,
		updated_at: new Date().toISOString(),
	};
};

/**
 *
 * @param value
 * @returns
 */
export const persistentToTicketType: Adaptator<TicketTypeModel, TicketType> = (value: TicketTypeModel): TicketType => {
	return {
		...value,
		id: value.id!,
		color: value.color as TicketTypeColorEnum,
		createdAt: new Date(value.created_at!),
		updatedAt: new Date(value.created_at!),
	};
};
