import { Confirm, Input, Select, prompt } from "@cliffy/prompt";
import { TicketFieldTypeEnum } from "../../../../core/entities/ticket-field/ticket-field-type.enum.ts";

export const createTicketFieldPrompt = () => {
	return new Promise((resolve: (value: unknown) => void, reject: (reason?: any) => void) => {
		prompt([
			{
				name: "label",
				message: "What's the field name? (Return empty to stop here)",
				type: Input,
				validate: (value: string): boolean | string => (value.trim() === "" ? "No more fields" : true),
			},
			{
				name: "required",
				message: "Is he required?",
				type: Confirm,
			},
			{
				name: "type",
				message: "Select the field type",
				type: Select,
				options: Object.keys(TicketFieldTypeEnum).filter(
					(key: string | number): boolean =>
						typeof parseInt(key as any) === "number" && !isNaN(parseInt(key as any))
				),
			},
		]);
	});
};
