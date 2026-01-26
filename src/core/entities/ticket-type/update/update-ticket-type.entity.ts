import type { TicketType } from "../ticket-type.entity.ts";

export type UpdateTicketType = Omit<TicketType, "id" | "createdAt" | "updatedAt">;
