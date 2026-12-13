# Documentation — `todo-cli` (gestion de tickets / todo en Markdown)

> **Dossier de destination autorisé :** `./docs` (écriture). Le reste du dépôt est en lecture seule. Le dossier `old/` a
> été ignoré délibérément (code legacy).

---

## 1. Présentation synthétique

`todo-cli` est une interface en ligne de commande (CLI) développée en **TypeScript sous Deno**. Son objectif est de
gérer des **tickets** (tâches / todo) organisés par **types de tickets**, stockés dans une base de données **SQLite**,
et de pouvoir en produire une restitution sous forme de **fichiers Markdown**.

Le nom du dépôt (`tool-todo-md-cli`) et le contenu du dossier `exemples/` (base de données `datas.db` + ébauche
`TestExemple.md`) indiquent que la vocation métier de l'outil est de générer des documents Markdown structurés à partir
des données de tickets.

> **État du projet :** le code est à un stade de **pré-prototype / preuve de concept**. Plusieurs commandes portent
> encore le libellé `"TODO"`, le `README.md` racine est quasi vide (uniquement un rappel d'usage de Kysely avec SQLite),
> et certaines parties de l'infrastructure sont commentées ou incomplètes (voir § 14).

---

## 2. Vision business (ce que l'outil apporte)

### 2.1 Problème adressé

Les équipes qui gèrent un backlog de tâches (tickets) ont besoin :

- de structurer leurs tickets par **type** (ex. : Epic, User Story, Task, Bug…),
- d'associer à chaque type des **champs personnalisés** (libellé, type de donnée, obligatoire ou non),
- de stocker tout cela dans une base locale légère (SQLite, pas de serveur requis),
- d'exporter ou d'afficher ces tickets sous forme de **Markdown** pour les intégrer dans de la documentation, des dépôts
  Git, des wiki ou des générateurs de sites statiques.

### 2.2 Valeur ajoutée attendue

| Domaine           | Apport métier                                                                               |
|-------------------|---------------------------------------------------------------------------------------------|
| **Simplicité**    | CLI interactive, pas de base de serveur, un seul fichier bitaire après compilation          |
| **Portabilité**   | SQLite + Markdown = fichiers lisibles partout, versionnables dans Git                       |
| **Extensibilité** | Les types de tickets et leurs champs sont configurables dynamiquement via le CLI            |
| **Traçabilité**   | Chaque ticket/champ possède un identifiant, des dates de création/modification et un statut |

### 2.3 Cibles utilisateur

- Développeurs et tech leads souhaitant gérer un backlog léger sans outil lourd (Jira, Azure DevOps, etc.)
- Équipes documentant leurs tickets dans des dépôts Git (Markdown natif)
- Projets nécessitant une base de données embarquée et portable (SQLite)

---

## 3. Périmètre fonctionnel actuel

Ce qui est effectivement implémenté dans le code source (`src/`) :

### 3.1 Domain métier

Deux agrégats principaux :

1. **TicketType** (type de ticket)
    - `id` : identifiant
    - `name` : nom (ex. "Epic", "UserStory", "Task")
    - `color` : couleur parmi une énumération fixe (`red`, `orange`, `yellow`, `green`, `blue`, `purple`, `brown`,
      `white`, `black`)
    - `createdAt`, `updatedAt` : timestamps

2. **TicketField** (champ rattaché à un type de ticket)
    - `id` : identifiant
    - `type` : type de donnée du champ (`STRING`, `NUMBER`, `BOOLEAN`, `DATE`, `CODE`)
    - `name` : nom technique du champ
    - `label` : libellé affiché
    - `required` : booléen, champ obligatoire ou non
    - `content` : contenu sérialisé en JSON
    - `ticketTypeId` : clé étrangère vers `TicketType` (cascade en suppression)
    - `createdAt`, `updatedAt` : timestamps

Relation : un `TicketType` possède plusieurs `TicketField` (1→N).

### 3.2 Commandes CLI disponibles

| Commande        | Description                                            | Statut                             |
|-----------------|--------------------------------------------------------|------------------------------------|
| `todo version`  | Affiche le nom et la version du CLI                    | Opérationnelle                     |
| `todo type`     | Liste les types de tickets en base                     | Opérationnelle (affichage brut)    |
| `todo type add` | Crée interactivement un type de ticket avec ses champs | Opérationnelle (prompt interactif) |

Le flux `todo type add` guide l'utilisateur à travers :

1. Saisie du nom du type,
2. Choix de la couleur (liste déroulante),
3. Boucle d'ajout de champs : nom du champ, obligatoire ou non, type de donnée,
4. Persistance du type puis de chaque champ lié.

### 3.3 Ce qui n'est pas (encore) implémenté

- Génération effective de fichiers Markdown à partir des tickets (c'est l'objectif affiché par le nom du dépôt et
  l'exemple `exemples/TestExemple.md`, mais aucune fonction de rendu Markdown n'est présente dans `src/`).
- Commandes de lecture/affichage des tickets (`todo ls`, `todo cat` évoquées dans `TestExemple.md` n'existent pas dans
  le code).
- Gestion des tickets eux-mêmes (CRUD Ticket), uniquement des types et des champs de types.

---

## 4. Modèle de données et schéma SQL

### 4.1 Tables créées par les migrations

Deux migrations, appliquées automatiquement au démarrage via `migrationsUp()` :

**`20251103_create_ticket_type`** — table `ticket_type` :

```sql
CREATE TABLE IF NOT EXISTS ticket_type
(
    id
    INTEGER
    PRIMARY
    KEY
    AUTOINCREMENT
    UNIQUE,
    name
    TEXT,
    color
    TEXT,
    created_at
    TIMESTAMP
    DEFAULT
    CURRENT_TIMESTAMP,
    updated_at
    TIMESTAMP
    DEFAULT
    CURRENT_TIMESTAMP
);
```

**`20251104_create_ticket_field`** — table `ticket_field` :

```sql
CREATE TABLE IF NOT EXISTS ticket_field
(
    id
    INTEGER
    PRIMARY
    KEY
    AUTOINCREMENT
    UNIQUE,
    type
    INTEGER,
    name
    TEXT
    UNIQUE,
    label
    TEXT
    DEFAULT
    '',
    content
    TEXT
    DEFAULT
    '{}',
    required
    BOOLEAN
    DEFAULT
    0,
    ticket_type_id
    INTEGER
    DEFAULT
    NULL,
    created_at
    TIMESTAMP
    DEFAULT
    CURRENT_TIMESTAMP,
    updated_at
    TIMESTAMP
    DEFAULT
    CURRENT_TIMESTAMP,
    FOREIGN
    KEY
(
    ticket_type_id
) REFERENCES ticket_type
(
    id
) ON DELETE CASCADE
  ON UPDATE CASCADE
    );
```

### 4.2 Mappage entité ↔ base

Des adaptateurs (`infrastructure/databases/sqlite/adaptators/`) convertissent entre les entités TypeScript et les lignes
SQL :

- `createTicketTypeToPersistent` / `persistentToTicketType`
- `createTicketFieldToPersistent` / `updateTicketFieldToPersistent` / `persistentToTicketField`

Le contenu des champs est stocké sous forme de chaîne JSON (`content TEXT`), désérialisé à la lecture.

### 4.3 Base de données d'exemple

Le dossier `exemples/` contient une base SQLite déjà renseignée (`datas.db`, avec ses fichiers WAL/SHM associés),
servant de référence et de jeu d'essai. Le fichier `exemples/TestExemple.md` est une **ébauche** du rendu Markdown visé
(frontmatter YAML, sections de tickets, cases à cocher, sous-tickets UserStory/Task). Il ne doit **pas** être pris au
pied de la lettre : ses énumérations y sont incohérentes avec le code réel (ex. `DATE = 3` et `CODE = 3` dupliqués,
alors que le code définit `DATE = 4` et `CODE = 5`).

---

## 5. Architecture technique

Le projet respecte une **architecture hexagonale / Clean Architecture** en couches :

```
src/
├── core/                   → Couche métier (indépendante des frameworks)
│   ├── entities/           → Entités du domaine (TicketType, TicketField…)
│   ├── ports/              → Interfaces (repositories, logger, use-case)
│   ├── queries/            → Types de requêtes
│   ├── data/               → Types de base (Id, PaginatedResponse…)
│   ├── errors/             → Hiérarchie d'exceptions métier
│   └── messages/           → Catalogue de messages système/validation/ressource
├── application/            → Cas d'usage (Use Cases)
│   └── use-cases/          → ex. CreateTicketTypeWithFieldsUseCase
├── infrastructure/         → Adaptateurs techniques
│   ├── databases/sqlite/   → Client SQLite, connecteur, repositories, adaptateurs, migrations, modèles
│   ├── adapters/logger/    → Adaptateur de logging (Deno std `log`)
│   ├── adapters/config/    → Parsing de configuration (Joi + dotenv + Deno.env)
│   └── validators/         → Schémas de validation Joi
├── interfaces/cli/commands/→ Point d'entrée CLI (cliffy)
│   ├── version/
│   └── ticket-type/
├── config/                 → Configuration agrégée et typée
└── utils/                  → Utilitaires (sanitizer, mapper toSnakeCase, typing)
```

### Principes clés

- **Dépendance inversée** : les repositories implémentent des ports définis dans `core/ports` ; le core ne connaît pas
  SQLite.
- **Adaptateurs** : traduction entre les entités métier et le format persistant (SQL).
- **Validation en deux couches** : schémas Joi au niveau infrastructure + validation métier dans les
  entités/create/update.
- **Configuration externalisable** : valeurs par défaut surchargeables par variables d'environnement (via
  `config-parser.ts` qui lit `Deno.env.get`).

---

## 6. Stack technique et dépendances

Gestionnaire de runtime et paquet : **Deno** (`deno.json`).

| Dépendance              | Rôle                                         | Provenance |
|-------------------------|----------------------------------------------|------------|
| `@cliffy/command`       | Définition des commandes CLI                 | JSR        |
| `@cliffy/prompt`        | Prompts interactifs (Input, Select, Confirm) | JSR        |
| `@cliffy/ansi`          | Couleurs et styles ANSI dans le terminal     | JSR        |
| `sqlite` (`@db/sqlite`) | Client et connecteur SQLite                  | JSR        |
| `better-sqlite3`        | Pilote SQLite sous-jacent (npm)              | npm        |
| `joi`                   | Validation de schémas (config)               | npm        |
| `dotenv` (Deno std)     | Chargement variables d'environnement         | Deno std   |
| `log` (Deno std)        | Journalisation structurée                    | Deno std   |
| `path` (Deno std)       | Manipulation de chemins                      | Deno std   |
| `@std/assert`           | Assertions de tests                          | JSR        |

### Compilation et build (`deno.json`, tasks)

- `dev` : exécution en mode développement avec les permissions système requises.
- `build:linux` / `build:mac` / `build:win` : compilation en binaire natif autonome (`deno compile`) pour Linux, macOS
  et Windows.

Permissions demandées (`--allow-...`) : `sys`, `ffi`, `env`, `read`, `write`, `net` (localhost:8080, deno.land).

---

## 7. Interface en ligne de commande (CLI)

Point d'entrée : `src/index.ts`. Il utilise `cliffy/command` et enregistre les sous-commandes :

```ts
await new Command()
    .name(pkg.name)          // "todo"
    .version(pkg.version)    // "1.0.0"
    .description(pkg.description) // "A Todo CLI"
    .command("type", ticketTypeCommand)
    .command("version", versionCommand)
    .parse(Deno.args);
```

### 7.1 `todo version`

Affiche `todo 1.0.0`.

### 7.2 `todo type`

Liste tous les types de tickets stockés en base (appel `ticketTypeRepository.find()`), puis affiche la réponse brute
dans la console.

### 7.3 `todo type add`

Commande interactive qui crée un type de ticket et ses champs associés. Séquence :

1. Prompt `Input` pour le nom du type.
2. Prompt `Select` pour la couleur parmi `TicketTypeColorEnum`.
3. Boucle `while` pour ajouter des champs : saisie du libellé (chaîne vide pour arrêter), confirmation obligatoire,
   sélection du type de champ parmi `TicketFieldTypeEnum` (filtré pour exclure les clés numériques brutes).
4. Persistance du `TicketType`, puis itération sur les champs pour leur affecter l'`id` du type créé et les enregistrer.

> **Remarque qualité** : dans `ticket-type.command.ts` (ligne 108), la commande `todo type` référence `DbClient` alors
> que la classe implémentée s'appelle `DbSqliteClient` ; par ailleurs `DbSqliteClient.migrate` et `.query` retournent
> `null as any` (implémentation squelette/commentée). Ces éléments indiquent que la couche d'accès aux données est en
> cours de remaniement.

---

## 8. Flux de création d'un type de ticket (détail technique)

1. Initialisation du logger (`Logger.initialize(config.logger)`).
2. Instanciation de `DbSqliteClient` avec le logger et la config de base de données.
3. Appel `dbClient.migrationsUp()` : applique les migrations SQLite non encore exécutées (suivi dans une table interne,
   bien que `DbSqliteClient.migrate` soit actuellement null ; le repository accède directement à `this.db.raw`).
4. Instanciation de `TicketTypeRepository` et `TicketFieldRepository`.
5. Saisie interactive des données via `@cliffy/prompt`.
6. Appel `ticketTypeRepository.create(createTicketTypeInput)` → insertion SQL
   `INSERT INTO ticket_type (name, color) VALUES (?, ?) RETURNING *`.
7. Pour chaque champ : affectation de `ticketTypeId`, puis `ticketFieldRepository.create(value)` → insertion SQL dans
   `ticket_field`.
8. Affichage de confirmations colorées (`✔ - Ticket type ... saved`).

---

## 9. Configuration

Fichier unique : `src/config/config.default.ts`, validé par `src/config/config.schema.ts` (Joi) et agrégé par
`src/config/index.ts`.

Structure :

```ts
{
    database: {
        connection: {
            filename: string
        }
    ,   // chemin du fichier SQLite (défaut: ./exemples/datas.db)
        migrations: {
            directory: string
        }
    ,  // dossier des migrations (défaut: ./src/.../migrations)
    }
,
    logger: LogConfig                     // configuration du logger Deno std `log`
}
```

Particularités :

- Les migrations sont stockées dans le dossier source, pas à côté de la base de données.
- Le logger par défaut écrit en console (niveau DEBUG) et, pour certains noms de logger (`http`, `error`), dans un
  fichier rotatif `./exemples/logs/errors.log` (10 Mo, 5 sauvegardes).
- `config-parser.ts` permet la surcharge de chaque valeur de configuration par une variable d'environnement dont la clé
  est le chemin en majuscules (ex. `DATABASE__CONNECTION__FILENAME`).

---

## 10. Logging et gestion d'erreurs

### 10.1 Logger

Adaptateur `infrastructure/adapters/logger/logger.ts` implémentant le port `core/ports/logger/logger-port.interface.ts`.
Niveaux : `debug`, `info`, `warn`, `error`, `critical`. Format par défaut incluant timestamp, niveau, nom du logger,
message, contexte et erreur.

### 10.2 Hiérarchie d'exceptions

Toutes dans `src/core/errors/` :

- `resource/` : `not-found.exception.ts`, `creation-failure.exception.ts`, `update-failure.exception.ts`,
  `deletation-failure.exception.ts`
- `system/database/` : `db-init-failure.exception.ts`, `db-init-migration.exception.ts`
- `system/configuration/` : `configuration-failure.exception.ts`
- `system/unknown.exception.ts`
- `exception.ts` (classe de base)

Une `exceptionMatrice` associe chaque famille d'erreur à un code numérique de base (système = 0, authentification =
1000, etc.).

> **Remarque** : plusieurs fautes de frappe sont présentes dans les noms de fichiers et libellés (`deletation` au lieu
> de `deletion`, `titcket-type.repository.port.ts` au lieu de `ticket-type`). Elles n'ont pas d'impact fonctionnel mais
> méritent d'être corrigées.

---

## 11. Sécurité et permissions Deno

L'application est compilée/exécutée avec un jeu de permissions explicites :

- `--allow-sys`, `--allow-ffi` : accès système et interface étrangère (requis par better-sqlite3).
- `--allow-env` : lecture des variables d'environnement (configuration).
- `--allow-read`, `--allow-write` : lecture/écriture du fichier SQLite, des logs et des migrations.
- `--allow-net=localhost:8080,deno.land` : réseau restreint (localhost et deno.land uniquement).

Aucun accès réseau large n'est autorisé, ce qui limite la surface d'attaque pour un outil local.

---

## 12. Build et distribution

Trois cibles de compilation binaire autonome définies dans `deno.json` :

- `dist/mycli` (Linux x86_64)
- `dist/mycli` (macOS x86_64)
- `dist/mycli.exe` (Windows x86_64)

Chaque binaire embarque le runtime Deno et l'application, donc utilisable sans installation de Deno sur la machine
cible.

---

## 13. Dossier `exemples/` (référence, non généré par le code actuel)

| Fichier                         | Rôle                                                                                                                                                                           |
|---------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `datas.db`                      | Base SQLite déjà peuplée (jeu de données de référence).                                                                                                                        |
| `datas.db-wal` / `datas.db-shm` | Fichiers associés au mode WAL de SQLite.                                                                                                                                       |
| `TestExemple.md`                | Ébauche du rendu Markdown visé (frontmatter YAML, tickets colorés, cases à cocher, sous-tickets). À traiter comme une source d'inspiration, pas comme une spécification figée. |

---

## 14. État de maturité, limites et points d'attention

Ce dépôt est un **pré-prototype**. Voici les éléments à prendre en compte avant toute utilisation en production :

1. **Génération Markdown absente** : malgré le nom du dépôt et l'exemple `TestExemple.md`, le code ne contient pas
   encore de fonction de rendu de tickets en Markdown. C'est le principal manque fonctionnel par rapport à la vocation
   métier affichée.
2. **Commandes incomplètes** : plusieurs descriptions de commandes sont `"TODO"` ; les commandes `ls` / `cat` évoquées
   dans l'exemple n'existent pas.
3. **Couche d'accès aux données en transition** : `DbSqliteClient` expose `migrate` et `query` comme `null as any` ; la
   classe commentée ci-dessous utilisait `better-sqlite3` directement alors que la classe active utilise `@db/sqlite` +
   `DbSqliteConnector`. Le repository `ticket-type.repository.ts` fait référence à `this.db.raw`, qui n'est pas exposé
   par `DbSqliteClient`.
4. **Repository abstrait `Repository`** : contient des références codées en dur à `TicketField` et
   `persistentToTicketField`, ce qui le rend non générique malgré son nom.
5. **Qualité du code** : fautes de frappe (`deletation`, `titcket-type`), descriptions `"TODO"`, types `any` utilisés
   dans les commandes CLI.
6. **Ébauche `TestExemple.md`** : ses énumérations (`TicketFieldTypeEnum` avec `DATE = 3` et `CODE = 3`) sont
   incohérentes avec le code réel (`DATE = 4`, `CODE = 5`). À ne pas utiliser comme spécification de référence.
7. **Dossier `old/`** : ignoré dans cette documentation (code legacy, non maintenu).

### Recommandations pour la suite

- Implémenter le service de rendu Markdown (génération du frontmatter YAML, tableaux de tickets, cases à cocher,
  sous-tickets) à partir des entités `TicketType` / `TicketField`.
- Terminer et unifier le client SQLite (choisir entre `@db/sqlite` et `better-sqlite3`, exposer un `.raw` cohérent ou
  utiliser exclusivement le connecteur).
- Ajouter les commandes CRUD des tickets (`ls`, `cat`, `add`, `update`, `delete`) et les commandes de génération de
  fichier `.md`.
- Corriger les fautes de frappe, remplacer les `"TODO"` et les types `any`, et compléter les tests (un seul test existe
  actuellement : `logger.test.ts`).

---

## 15. Glossaire

| Terme              | Définition                                                                                                             |
|--------------------|------------------------------------------------------------------------------------------------------------------------|
| TicketType         | Type de ticket (ex. Epic, UserStory, Task) définissant une catégorie et ses champs associés.                           |
| TicketField        | Champ personnalisé rattaché à un type de ticket, avec un type de donnée et une éventuelle obligation.                  |
| CLI                | Interface en ligne de commande.                                                                                        |
| SQLite             | Base de données relationnelle embarquée, stockée dans un seul fichier.                                                 |
| WAL                | Write-Ahead Logging, mode de journalisation de SQLite pour la concurrence en lecture/écriture.                         |
| Clean Architecture | Architecture séparant le cœur métier (core) des détails techniques (infrastructure, CLI) via des ports et adaptateurs. |
| JSR / npm          | Registres de paquets utilisés par Deno.                                                                                |

---
*Documentation générée à partir de l'exploration du dépôt `tool-todo-md-cli`. Le dossier `old/` a été ignoré ; le
dossier `exemples/` est traité comme référence (ébauche). Seul le dossier `./docs` est ouvert en écriture dans le cadre
de cette production.*