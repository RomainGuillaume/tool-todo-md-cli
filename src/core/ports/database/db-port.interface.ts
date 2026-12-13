import type { Knex } from "knex";
import type { DbClientType } from "./db-client-type.enum.js";

/**
 * Port d'accès à la base de données (Hexagonale).
 *
 * Le domaine et les cas d'utilisation ne connaissent pas le client concret
 * (better-sqlite3, pg, ...). Ils dépendent de ce port.
 *
 * Deux responsabilités :
 *  1. S'assurer que la BDD est accessible et à jour (connexion + migrations)
 *     avant qu'aucune commande ne s'execute : IDbPort.ensureReady()
 *  2. Fournir un client de requete aux depots (infrastructure)
 */
export interface IDbPort {
	readonly clientType: DbClientType;

	/**
	 * La BDD est connectee et a jour (migrations appliquees).
	 * Passe a true uniquement apres une ensureReady() reussie.
	 */
	readonly isReady: boolean;

	/**
	 * Se connecte a la BDD et verifie qu'elle est a jour.
	 * Bloque tant que la BDD n'est pas operationnelle.
	 *
	 * Appele avant CHAQUE commande (hook preAction commander).
	 * Doit rester le plus rapide possible : si aucune migration n'est en
	 * attente, il ne faut executer qu'une verification tres legere.
	 */
	ensureReady(): Promise<void>;

	/** Client de requete brut (Knex) expose aux depots. */
	getClient(): Knex;

	/** Ferme la connexion a la BDD. */
	destroy(): Promise<void>;
}
