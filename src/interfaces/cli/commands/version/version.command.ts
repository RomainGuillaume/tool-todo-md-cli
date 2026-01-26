import { Command } from "@cliffy/command";
import pkg from "../../../../../deno.json" with { type: "json" };

export const versionCommand = new Command()
	.name("version")
	.description("Affiche la version du CLI")
	.action(() => console.log(`${pkg.name} ${pkg.version}`));
