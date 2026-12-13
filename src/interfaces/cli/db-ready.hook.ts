import type {Command} from "commander";

declare module "commander" {
    interface Command {
        needsDb?: boolean;
    }
}

import {config} from "../../config/index.js";
import {Logger} from "../../infrastructure/adapters/logger/logger.js";
import {buildDbClient} from "../../infrastructure/databases/db-client-factory.js";
import {DbContext} from "../../infrastructure/databases/db-context.js";
import {DbInitFailureException} from "../../core/errors/system/database/db-init-failure.exception.js";

/**
 * Installe le système "BDD prête avant chaque commande" sur le programme Commander.
 *
 * Hook preAction  : se connecte a la BDD et verifie qu'elle est a jour
 *                    (migrations) AVANT d'executer la commande.
 * Hook postAction : ferme la connexion proprement.
 *
 * Le client BDD prepare est rendu disponible aux commandes via DbContext.
 *
 * Optimisation vitesse :
 *   - Les commandes qui n'ont pas besoin de la BDD (ex: --version) peuvent
 *     se desabonner avec command.needsDb = false.
 *   - ensureReady() ne fait qu'une verification legere quand la BDD est
 *     deja a jour (aucune migration lente n'est relancee).
 */
export function installDbReadyHook

(program: Command): void {
    program.hook("preAction", async (_hookedCommand: Command, command: Command) => {
        if (command.needsDb === false) {
            return;
        }
        // --version et la commande 'version' n'ont pas besoin de la BDD : les ignorer
        // pour garder ces commandes instantanees.
        if (command.name() === "version") {
            return;
        }

        Logger.initialize(config.logger);
        const logger = new Logger("db");

        try {
            const db = buildDbClient(logger, config.database);
            await db.ensureReady();
            DbContext.set(db);
        } catch (e: unknown) {
            throw new DbInitFailureException(
                `Impossible de rendre la base de données opérationnelle : ${
                    e && typeof e.toString === "function" ? e.toString() : String(e)
                }`,
            );
        }
    });

    program.hook("postAction", async () => {
        await DbContext.clear();
    });
}
