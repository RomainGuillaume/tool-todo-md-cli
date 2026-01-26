import type { TicketField } from "../ticket-field.entity.ts";

export type UpdateTicketField = Omit<TicketField, "id" | "createdAt" | "updatedAt">;
