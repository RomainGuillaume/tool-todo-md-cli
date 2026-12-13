# todo-cli

CLI de gestion de tickets (todo) en **Node.js + TypeScript**, avec stockage **SQLite** et vocation à générer des documents **Markdown**.

## Installation

```bash
npm install
```

## Utilisation

### Développement (lancement simple, sans rechargement automatique)

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Lancement

```bash
npm start
# ou directement
node dist/index.js
```

## Commandes disponibles

| Commande | Description |
|----------|-------------|
| `todo version` | Affiche la version du CLI |
| `todo type` | Liste les types de tickets en base |
| `todo type add` | Crée interactivement un type de ticket avec ses champs |

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Runtime | Node.js >= 20 |
| Langage | TypeScript 5 |
| CLI | commander.js + @inquirer/prompts |
| Base de données | SQLite (better-sqlite3) + knex.js |
| Validation | zod |
| Logging | pino |
| Variables d'env | dotenv |
| Build | tsc (TypeScript) |
| Dev | tsx |
| Tests | Vitest |

## Structure du projet

```
src/
├── core/                 → Cœur métier (entités, ports, erreurs, messages)
├── application/          → Cas d'usage (use cases)
├── infrastructure/       → Adaptateurs techniques (SQLite, logger, config)
├── interfaces/cli/       → Commandes CLI (commander + inquirer)
├── config/               → Configuration agrégée et typée (zod)
└── utils/                → Utilitaires (sanitizer, mapper, typing)
```

## Migration depuis Deno

Ce projet a été migré de Deno vers Node.js :

- `@cliffy/command` → `commander`
- `@cliffy/prompt` → `@inquirer/prompts`
- `@cliffy/ansi` → `chalk`
- `@db/sqlite` + `better-sqlite3` → `knex.js` + `better-sqlite3`
- `joi` → `zod`
- `log` (Deno std) → `pino`
- `dotenv` (Deno std) → `dotenv` (npm)
- `path` (Deno std) → `node:path`

## Tests

```bash
npm test
```

## Dossiers à ignorer

Le dossier `old/` contient du code legacy et doit être ignoré. Le dossier `exemples/` contient une base de données SQLite de référence et une ébauche de rendu Markdown (`TestExemple.md`).
