import {Command} from "commander";
import {select, input, confirm} from "@inquirer/prompts";
import chalk from "chalk";
import {config} from "../../../../config/index.js";
import {Logger} from "../../../../infrastructure/adapters/logger/logger.js";
import {DbContext} from "../../../../infrastructure/databases/db-context.js";
import {TicketTypeRepository} from "../../../../infrastructure/databases/sqlite/repositories/ticket-type.repository.js";
import {
    TicketFieldRepository
} from "../../../../infrastructure/databases/sqlite/repositories/ticket-field.repository.js";
import {TicketTypeColorEnum} from "../../../../core/entities/ticket-type/ticket-type-color.enum.js";
import type {CreateTicketField} from "../../../../core/entities/ticket-field/create/create-ticket-field.entity.js";
import {TicketFieldTypeEnum} from "../../../../core/entities/ticket-field/ticket-field-type.enum.js";
import type {TicketType} from "../../../../core/entities/ticket-type/ticket-type.entity.js";

export const createTicketTypeCommand = new Command()
    .name("add")
    .description("Crée un type de ticket avec ses champs")
    .action(async () => {
        Logger.initialize(config.logger);

        const db = DbContext.get();

        const ticketTypeRepository = new TicketTypeRepository(new Logger("repository"), db);
        const ticketFieldRepository = new TicketFieldRepository(new Logger("repository"), db);

        const name: string = await input({message: "What's the type name?"});

        const colorKeys = Object.keys(TicketTypeColorEnum) as (keyof typeof TicketTypeColorEnum)[];
        const color: string = await select({
            message: "Select the type's color",
            choices: colorKeys.map((k) => ({name: k, value: TicketTypeColorEnum[k]})),
        });

        console.log(chalk.cyan(`✔ - Ticket type "${name}" saved`));

        const createTicketFields: CreateTicketField[] = [];

        while (true) {
            console.log(chalk.italic.gray("(Add fields to your new type)"));

            const label: string = await input({
                message: "What's the field name? (Return empty to stop here)",
            });

            if (!label || label.trim() === "") {
                break;
            }

            const required: boolean = await confirm({
                message: "Is it required?",
                default: true,
            });

            const typeKeys = Object.keys(TicketFieldTypeEnum)
                .filter((k) => typeof parseInt(k) !== "number" || isNaN(parseInt(k)))
                .map((k) => ({name: k, value: TicketFieldTypeEnum[k as keyof typeof TicketFieldTypeEnum]}));

            const fieldType: number = await select({
                message: "Select the field type",
                choices: typeKeys,
            });

            createTicketFields.push({
                type: fieldType,
                label,
                required,
                content: {_value: null},
                ticketTypeId: null,
            });

            console.log(chalk.cyan(`✔ - Field "${label}" saved`));
        }

        const persistedTicketType: TicketType = await ticketTypeRepository.create({name, color: color as any});

        for (const value of createTicketFields) {
            value.ticketTypeId = persistedTicketType.id;
            await ticketFieldRepository.create(value);
        }
    });

export const ticketTypeCommand = new Command()
    .name("type")
    .description("Gère les types de tickets")
    .arguments("[name:string]")
    .action(async () => {
        Logger.initialize(config.logger);

        const db = DbContext.get();

        const ticketTypeRepository = new TicketTypeRepository(new Logger("repository"), db);

        const response = await ticketTypeRepository.find();

        console.log(response.data);
    })
    .addCommand(createTicketTypeCommand);
