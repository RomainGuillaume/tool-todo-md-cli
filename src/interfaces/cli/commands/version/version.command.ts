import { Command } from "commander";
import pkg from "../../../../../package.json" with { type: "json" };

export const versionCommand = new Command()
	.name("version")
	.description("Affiche la version du CLI")
	.action(() => console.log(`${pkg.name} ${pkg.version}`));
