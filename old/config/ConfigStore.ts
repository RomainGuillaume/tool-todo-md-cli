import { join } from "https://deno.land/std@0.203.0/path/mod.ts";

/**
 * class ConfigStore
 */
export class ConfigStore<
	T extends Record<string, unknown> = Record<string, unknown>
> {
	private configPath: string;
	private data: T;

	/**
	 *
	 * @param appName
	 * @param defaults
	 */
	public constructor(appName: string, defaults: T = {} as T) {
		const home =
			Deno.build.os === "windows"
				? Deno.env.get("APPDATA") ??
				  join(Deno.env.get("USERPROFILE") ?? "", "AppData", "Roaming")
				: join(Deno.env.get("HOME") ?? "", ".config");

		const appDir = join(home, appName);

		this.configPath = join(appDir, "config.json");

		try {
			Deno.mkdirSync(appDir, { recursive: true });
		} catch {
			// le dossier existe déjà
		}

		try {
			const content = Deno.readTextFileSync(this.configPath);

			this.data = { ...defaults, ...JSON.parse(content) };
		} catch {
			this.data = defaults;
			this.save();
		}
	}

	/**
	 *
	 * @param key
	 * @returns
	 */
	public get<K extends keyof T>(key: K): T[K] {
		return this.data[key];
	}

	/**
	 *
	 * @param key
	 * @param value
	 */
	public set<K extends keyof T>(key: K, value: T[K]): void {
		this.data[key] = value;
		this.save();
	}

	/**
	 *
	 * @param key
	 */
	public delete<K extends keyof T>(key: K): void {
		delete this.data[key];
		this.save();
	}

	/**
	 *
	 * @returns
	 */
	public all(): T {
		return this.data;
	}

	/**
	 *
	 */
	private save() {
		Deno.writeTextFileSync(
			this.configPath,
			JSON.stringify(this.data, null, 2)
		);
	}
}
