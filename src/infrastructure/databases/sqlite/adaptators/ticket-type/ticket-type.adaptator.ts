import type { CreateTicketType } from "../../../../../core/entities/ticket-type/create/create-ticket-type.entity.js";
import type { TicketTypeModel } from "../../models/ticket-type/ticket-type.model.js";
import type { UpdateTicketType } from "../../../../../core/entities/ticket-type/update/update-ticket-type.entity.js";
import type { TicketType } from "../../../../../core/entities/ticket-type/ticket-type.entity.js";
import type { TicketTypeColorEnum } from "../../../../../core/entities/ticket-type/ticket-type-color.enum.js";

export const createTicketTypeToPersistent = (value: CreateTicketType): TicketTypeModel => {
	return { ...value } as TicketTypeModel;
};

export const updateTicketTypeToPersistent = (value: UpdateTicketType): TicketTypeModel => {
	return {
		name: value.name,
		color: value.color,
		updated_at: new Date().toISOString(),
	};
};

export const persistentToTicketType = (value: TicketTypeModel): TicketType => {
	return {
		id: value.id!,
		color: (value.color ?? "blue") as TicketTypeColorEnum,
		name: value.name!,
		createdAt: new Date(value.created_at!),
		updatedAt: new Date(value.updated_at ?? value.created_at!),
	};
};
