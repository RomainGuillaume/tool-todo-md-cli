import type { TicketField } from "../ticket-field.entity.js";

export type UpdateTicketField = Omit<TicketField, "id" | "createdAt" | "updatedAt">;
