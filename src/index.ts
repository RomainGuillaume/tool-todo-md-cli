import { Command } from "commander";
import pkg from "../package.json" with { type: "json" };
import { versionCommand } from "./interfaces/cli/commands/version/version.command";
import { ticketTypeCommand } from "./interfaces/cli/commands/ticket-type/ticket-type.command";

await new Command()
	.name(pkg.name)
	.version(pkg.version)
	.description(pkg.description)
	.addCommand(ticketTypeCommand)
	.addCommand(versionCommand)
	.parse(process.argv);
