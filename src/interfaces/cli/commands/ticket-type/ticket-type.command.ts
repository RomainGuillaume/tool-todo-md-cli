import { Select, Input, prompt, Confirm } from "@cliffy/prompt";
import { Command } from "@cliffy/command";
import { DbSqliteClient } from "../../../../infrastructure/databases/sqlite/db-sqlite-client.ts";
import { TicketTypeRepository } from "../../../../infrastructure/databases/sqlite/repositories/ticket-type.repository.ts";
import { config } from "../../../../config/index.ts";
import { Logger } from "../../../../infrastructure/adapters/logger/logger.ts";
import { TicketTypeColorEnum } from "../../../../core/entities/ticket-type/ticket-type-color.enum.ts";
import type { CreateTicketField } from "../../../../core/entities/ticket-field/create/create-ticket-field.entity.ts";
import type { CreateTicketType } from "../../../../core/entities/ticket-type/create/create-ticket-type.entity.ts";
import { TicketFieldTypeEnum } from "../../../../core/entities/ticket-field/ticket-field-type.enum.ts";
import { colors } from "@cliffy/ansi/colors";
import { TicketFieldRepository } from "../../../../infrastructure/databases/sqlite/repositories/ticket-field.repository.ts";
import type { TicketType } from "../../../../core/entities/ticket-type/ticket-type.entity.ts";

/**
 *
 */
export const createTicketTypeCommand = new Command().description("TODO").action(async (options: any) => {
	Logger.initialize(config.logger);

	const dbClient = new DbSqliteClient(new Logger("default"), config.database);

	await dbClient.migrationsUp();

	const ticketTypeRepository = new TicketTypeRepository(new Logger("repository"), dbClient),
		ticketFieldRepository = new TicketFieldRepository(new Logger("repository"), dbClient);

	const createTicketTypeInput: CreateTicketType = await prompt([
		{
			name: "name",
			message: "What's the type name?",
			type: Input,
		},
		{
			name: "color",
			message: "Select the type's color",
			type: Select,
			options: Object.keys(TicketTypeColorEnum),
		},
	]);

	console.log(colors.cyan(`✔ - Ticket type "${createTicketTypeInput.name}" saved`));

	const createTicketFields: CreateTicketField[] = [];

	while (true) {
		console.log(colors.italic.gray("(Add fields to your new type)"));

		const stillWantNewField: { label: string } | undefined = await prompt([
			{
				name: "label",
				message: "What's the field name? (Return empty to stop here)",
				type: Input,
			},
		]);

		if (!stillWantNewField || (stillWantNewField && stillWantNewField.label.trim() === "")) {
			break;
		}

		const createTicketField: CreateTicketField = await prompt([
			{
				name: "required",
				message: "Is he required?",
				default: true,
				type: Confirm,
			},
			{
				name: "type",
				message: "Select the field type",
				type: Select,
				options: Object.keys(TicketFieldTypeEnum).filter(
					(key: string | number): boolean =>
						typeof parseInt(key as any) !== "number" || isNaN(parseInt(key as any))
				),
			},
		]);

		createTicketFields.push({
			type: TicketFieldTypeEnum[createTicketField.type as any] as any,
			label: stillWantNewField.label,
			required: createTicketField.required,
			content: { _value: null },
			ticketTypeId: null,
		});

		console.log(colors.cyan(`✔ - Field "${stillWantNewField.label}" saved`));
	}

	console.log(createTicketTypeInput, createTicketFields);

	const persistedTicketType: TicketType = await ticketTypeRepository.create(createTicketTypeInput);

	for (const value of createTicketFields) {
		value.ticketTypeId = persistedTicketType.id;
		await ticketFieldRepository.create(value);
	}
});

export const ticketTypeCommand = new Command()
	.name("type")
	.description("TODO")
	.arguments("[name:string]")
	.action(async () => {
		//	.action(async (options: any, name?: string) => {
		Logger.initialize(config.logger);

		const dbClient = new DbClient(new Logger("default"), config.database);

		await dbClient.migrationsUp();

		const ticketTypeRepository = new TicketTypeRepository(new Logger("repository"), dbClient);

		const response = await ticketTypeRepository.find();

		console.log(response);
	})
	.command("add", createTicketTypeCommand);
