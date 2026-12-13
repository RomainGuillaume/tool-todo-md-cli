import type {ILoggerPort} from "../../core/ports/logger/logger-port.interface.js";
import type {IDbPort} from "../../core/ports/database/db-port.interface.js";
import {DbClientType} from "../../core/ports/database/db-client-type.enum.js";
import {DbSqliteClient} from "./sqlite/db-sqlite-client.js";

export type DbClientConfig = {
    client: DbClientType;
    connection: {
        filename?: string;
        host?: string;
        port?: number;
        user?: string;
        password?: string;
        database?: string;
    };
    migrations: {
        directory: string;
    };
};

/**
 * Fabrique de clients de base de données.
 *
 * Permet de supporter SQLite aujourd'hui et PostgreSQL demain sans toucher
 * au reste de l'application : il suffit d'ajouter un nouvel adaptateur
 * (impliquant IDbPort) et une nouvelle case dans ce switch.
 */
export function buildDbClient(
    logger: ILoggerPort,
    dbConfig: DbClientConfig,
): IDbPort {
    switch (dbConfig.client) {
        case DbClientType.Sqlite:
            return new DbSqliteClient(logger, {
                connection: {filename: dbConfig.connection.filename ?? ""},
                migrations: dbConfig.migrations,
            });
        case DbClientType.Postgres:
            throw new Error(
                `Client de base de données non encore implémenté : ${DbClientType.Postgres}`,
            );
        default:
            throw new Error(`Client de base de données inconnu : ${dbConfig.client as string}`);
    }
}
