import { parseConfig } from "../infrastructure/config/config-parser.js";
import { defaultConfig } from "./default";
import { configSchema } from "./schema";
import type { Config } from "./type";

export const config: Config = parseConfig(defaultConfig, configSchema) as unknown as Config;
