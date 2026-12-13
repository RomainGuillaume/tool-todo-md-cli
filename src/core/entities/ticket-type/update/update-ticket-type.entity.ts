import type { TicketType } from "../ticket-type.entity.js";

export type UpdateTicketType = Omit<TicketType, "id" | "createdAt" | "updatedAt">;
