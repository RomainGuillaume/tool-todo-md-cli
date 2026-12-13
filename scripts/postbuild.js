#!/usr/bin/env node
/**
 * Post-build script: ajoute les extensions .js aux imports relatifs dans dist/
 * Node.js ESM nécessite des extensions explicites, contrairement au bundler TS.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const distDir = join(process.cwd(), "dist");

function processDir(dir) {
	const entries = readdirSync(dir, { withFileTypes: true });

	for (const entry of entries) {
		const fullPath = join(dir, entry.name);

		if (entry.isDirectory()) {
			processDir(fullPath);
		} else if (entry.name.endsWith(".js")) {
			let content = readFileSync(fullPath, "utf8");
			const lines = content.split("\n");

			const newLines = lines.map((line) => {
				// Recherche les imports: from "..."
				const match = line.match(/from\s+"([^"]+)"/);
				if (match) {
					const path = match[1];
					// Ne traite que les imports relatifs (./ ou ../)
					if (
						(path.startsWith("./") || path.startsWith("../")) &&
						!path.endsWith(".js") &&
						!path.endsWith(".json")
					) {
						return line.replace(`from "${path}"`, `from "${path}.js"`);
					}
				}
				return line;
			});

			content = newLines.join("\n");
			writeFileSync(fullPath, content, "utf8");
		}
	}
}

processDir(distDir);
console.log("✅ Post-build: extensions .js ajoutées aux imports relatifs");
