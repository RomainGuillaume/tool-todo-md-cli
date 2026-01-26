import type { Id } from "../data/id.type.ts";

export const systemMessage = {
	EXCEPTION: {
		UNKNOWN: "An unknown error has just occurred",
		CONFIG: {
			VALIDATION_FAILURE: (error: string): string => `Error initializing configuration: ${error}`,
		},
		DB: {
			INIT_FAILURE: (error: string): string => `Error initializing database: ${error}`,
			MIGRATION_FAILURE: (error: string): string => `Error initializing migrations: ${error}`,
		},
	},
} as const;

export const authentificationMessage = {} as const;

export const authorisationMessage = {} as const;

export const validationMessage = {
	EXCEPTION: {
		INVALID_EMAIL: "Invalid email format",
		TYPE: (field: string, type: string): string => `The field "${field}" must be of "${type}" type`,
		REQUIRED: (field: string): string => `The field "${field}" is required`,
		MIN_LENGTH: (field: string, min: number): string =>
			`The field "${field}" must be at least ${min} characters long`,
		MAX_LENGTH: (field: string, max: number): string =>
			`The field "${field}" must be at max ${max} characters long`,
	},
} as const;

export const resourceMessage = {
	SUCCESS: {
		CREATED: (resource: string) => `The resource "${resource}" has been successfully created`,
		UPDATED: (resource: string, id: Id) =>
			`The resource "${resource}" with id "${id}" has been successfully updated`,
		PATCHED: (resource: string, id: Id) =>
			`The resource "${resource}" with id "${id}" has been successfully patched`,
		DELETED: (resource: string, id: Id) =>
			`The resource "${resource}" with id "${id}" has been successfully updated`,
		BULK_CREATED: (resource: string) => `Resources "${resource}" have  been successfully created`,
		BULK_UPDATED: (resource: string, ids: Id[]) =>
			`Resources "${resource}" with ids "${ids.join(", ")}" have been successfully updated`,
		BULK_PATCHED: (resource: string, ids: Id[]) =>
			`Resources "${resource}" with ids "${ids.join(", ")}" have been successfully patched`,
		BULK_DELETED: (resource: string, ids: Id[]) =>
			`Resources "${resource}" with ids "${ids.join(", ")}" have been successfully updated`,
	},
	EXCEPTION: {
		NOT_FOUND: (resource: string, id: Id) => `The resource "${resource}" with id "${id}" could not be found`,
		CREATED: (resource: string) => `The creation of the resource "${resource}" with had failed`,
		UPDATED: (resource: string, id: Id) => `The update of the resource "${resource}" with id "${id}" had failed`,
		DELETED: (resource: string, id: Id) =>
			`The deletation of the resource "${resource}" with id "${id}" had failed`,
	},
} as const;

export const ticketTypeMessages = {} as const;

export const messages = {
	SYSTEM: systemMessage,
	AUTHENTIFICATION: authentificationMessage,
	AUTHORISATION: authorisationMessage,
	VALIDATION: validationMessage,
	RESOURCE: resourceMessage,
	TICKET_TYPE: ticketTypeMessages,
} as const;
