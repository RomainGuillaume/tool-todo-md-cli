import { parseConfig } from "../infrastructure/config/config-parser.ts";
import { defaultConfig } from "./config.default.ts";
import { configSchema } from "./config.schema.ts";
import type { Config } from "./config.type.ts";

export const config: Config = await parseConfig(defaultConfig, configSchema);
