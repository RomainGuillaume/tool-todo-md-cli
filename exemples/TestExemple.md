---
title: Mon document
author: Jane Smith
date: 2024-01-15
tags: [documentation, guide]
hidden_vars:
  internal_id: 12345
  revision: 3
---

# Mon fichier Todo

## `Cksjdg457` Ma section

- [x] `Cksjdg457` Je dois faire cela
- [ ] `Cksjdg457` Je dois faire cela
- [ ] `Cksjdg457` Je dois faire cela

---

### Base

```typescript
// Base "TicketFieldTypeEnum"
export enum TicketFieldTypeEnum {
  STRING = 1,
  NUMBER = 2,
  BOOLEAN = 3,
  DATE = 3,
  CODE = 3,
}

// Base "TicketField"
export type TicketField = {
  "type": TicketFieldTypeEnum;
  "content": any;
};

// Enum "TicketTypeColorEnum"
export enum TicketTypeColorEnum {
  RED = "red",
  ORANGE = "orange",
  YELLOW = "yellow",
  GREEN = "green",
  BLUE = "blue",
  PURPLE = "purple",
  BROWN = "brown",
  WHITE = "white",
  BLACK = "black",
}

// Base "TicketType"
export type TicketType = {
  "id": string;
  "color": TicketTypeColorEnum;
  "name": string;
};

// Base "Ticket"
export type Ticket = {
  "type": TicketType;
  "id": string;
  "status": boolean;
  "title": string;
  "content": string;
  "fields": TicketField[];
  "children": {
    [x: string]: string[];
  };
};
```

---

### Exemple de commande via CLI

#### Voir tous les tickets

```shell
todo ls
```

#### Voir tous les tickets de type "epic" ou "us"

```shell
todo ls epic,us
```

#### Voir tous les tickets de type "us"

```shell
todo ls us
```

#### Regarder un ticket

```shell
todo cat E00010
```

---

### Exemple Ticket type "Epic"

#### Epic

| **Type**    | **`🟪 Epic`**                             |
| ----------- | ----------------------------------------- |
| **ID**      | _`E00010`_                                |
| **Status**  | ✅                                        |
| **Title**   | Je dois faire cela                        |
| **Desc**    | Lorem **ipsum** dolrem istu gaya de loras |
| **Planned** | `📅2025-09-30`                            |
| **State**   | **`✅Livré`**                             |

##### Content

> Lorem ipsum

##### UserStory

- [x] ┊ **`🟩 UserStory`** ┊ _`Cksjdg457`_ ┊ Je dois faire cela
- [ ] ┊ **`🟩 UserStory`** ┊ _`Cksjdg457`_ ┊ Je dois faire cela
- [ ] ┊ **`🟩 UserStory`** ┊ _`Cksjdg457`_ ┊ Je dois faire cela

---

### Exemple Ticket type "UserStory"

| **Type**    | `🟩 UserStory`                            |
| ----------- | ----------------------------------------- |
| **ID**      | `Cksjdg457`                               |
| **Status**  | ✅                                        |
| **Title**   | Je dois faire cela                        |
| **Desc**    | Lorem **ipsum** dolrem istu gaya de loras |
| **Planned** | `📅2025-09-30`                            |

---

### Exemple Ticket type "Task"

| **Type**    | `🟦 Task`                                 |
| ----------- | ----------------------------------------- |
| **ID**      | `Cksjdg457`                               |
| **Status**  | ✅                                        |
| **Title**   | Je dois faire cela                        |
| **Desc**    | Lorem **ipsum** dolrem istu gaya de loras |
| **Planned** | `📅2025-09-30`                            |
