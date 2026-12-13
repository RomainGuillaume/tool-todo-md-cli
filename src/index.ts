import { Command } from "commander";
import pkg from "../package.json" with { type: "json" };
import { versionCommand } from "./interfaces/cli/commands/version/version.command";
import { ticketTypeCommand } from "./interfaces/cli/commands/ticket-type/ticket-type.command";
import { installDbReadyHook } from "./interfaces/cli/db-ready.hook.js";

const program = new Command()
	.name(pkg.name)
	.version(pkg.version)
	.description(pkg.description)
	.addCommand(ticketTypeCommand)
	.addCommand(versionCommand);

// La BDD est verifiee/mise a jour AVANT chaque commande (sauf version/help).
installDbReadyHook(program);

await program.parse(process.argv);
