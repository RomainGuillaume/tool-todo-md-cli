import { Command } from "@cliffy/command";
import { versionCommand } from "../src/interfaces/cli/commands/version/version.command.ts";
import pkg from "../deno.json" with { type: "json" };
import { ticketTypeCommand } from "./interfaces/cli/commands/ticket-type/ticket-type.command.ts";

await new Command()
  .name(pkg.name)
  .version(pkg.version)
  .description(pkg.description)
  .command("type", ticketTypeCommand)
  .command("version", versionCommand)
  .parse(Deno.args);