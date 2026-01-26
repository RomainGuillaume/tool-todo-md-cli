import type { MarkdownReference } from "./MardownReference.ts";


/**
 * class MarkdownService
 */
export class MarkdownService {
	private dirPath: string;

	/**
	 * 
	 * @param dirPath 
	 */
	public constructor(dirPath: string) {
		this.dirPath = dirPath;
	}

	/**
	 * Lister tous les fichiers markdown
	 */
	public async listMarkdownFiles(): Promise<MarkdownReference[]> {
		const files: { name: string; path: string }[] = [];
		for await (const entry of Deno.readDir(this.dirPath)) {
			if (entry.isFile && entry.name.endsWith(".md")) {
				files.push({
					name: entry.name,
					path: `${this.dirPath}/${entry.name}`,
				});
			}
		}
		return files;
	}

	/**
	 * Lire le contenu d’un fichier markdown
	 *
	 * @param fileName
	 * @returns
	 */
	public async readFileContent(fileName: string): Promise<string> {
		const path = `${this.dirPath}/${fileName}`;
		return await Deno.readTextFile(path);
	}

	/**
	 * Retrouver une ligne contenant un texte
	 *
	 * @param fileName
	 * @param searchText
	 * @returns
	 */
	public async findLine(
		fileName: string,
		searchText: string
	): Promise<string | null> {
		const content = await this.readFileContent(fileName);
		const lines = content.split("\n");
		return lines.find((line) => line.includes(searchText)) ?? null;
	}

	/**
	 * Remplacer une ligne contenant un texte par une nouvelle ligne
	 *
	 * @param fileName
	 * @param searchText
	 * @param newText
	 */
	public async replaceLine(
		fileName: string,
		searchText: string,
		newText: string
	): Promise<void> {
		const path = `${this.dirPath}/${fileName}`;
		const content = await this.readFileContent(fileName);
		const lines = content.split("\n");
		const updatedLines = lines.map((line) =>
			line.includes(searchText) ? newText : line
		);
		await Deno.writeTextFile(path, updatedLines.join("\n"));
	}

	/**
	 * Supprimer un fichier markdown
	 *
	 * @param fileName
	 */
	public async deleteFile(fileName: string): Promise<void> {
		const path = `${this.dirPath}/${fileName}`;
		await Deno.remove(path);
	}

	/**
	 * Créer un fichier markdown avec un titre
	 *
	 * @param fileName
	 * @param title
	 */
	public async createFile(fileName: string, title: string): Promise<void> {
		const path = `${this.dirPath}/${fileName}`;
		const content = `# ${title}\n\n`;
		await Deno.writeTextFile(path, content);
	}
}
