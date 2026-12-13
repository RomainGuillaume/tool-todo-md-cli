import type {IDbPort} from "../../core/ports/database/db-port.interface.js";
import {DbNotInitializedException} from "../../core/errors/system/database/db-not-initialized.exception.js";

let _client: IDbPort | null = null;

/**
 * Contexte de la base de données pour la durée du processus CLI.
 *
 * Un CLI invoque une seule commande par processus, donc un client BDD est
 * cree au demarrage (hook preAction), partage entre toutes les commandes
 * sous-commandes via ce contexte, puis detruit a la fin (hook postAction).
 *
 * Cela evite de repasser le client en parametre à chaque couche tout en
 * gardant une séparation domaine/infrastructure (les depots dependent du
 * port IDbPort, pas de la classe concrete).
 */
export const DbContext = {
    set(client: IDbPort): void {
        _client = client;
    },

    get(): IDbPort {
        if (!_client) {
            throw new DbNotInitializedException();
        }
        return _client;
    },

    has(): boolean {
        return _client !== null;
    },

    async clear(): Promise<void> {
        if (_client) {
            await _client.destroy();
        }
        _client = null;
    },
};
