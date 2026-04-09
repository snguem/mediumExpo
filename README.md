# 📚 MediumExpo — Plateforme de gestion de devoirs pour institutions éducatives

**MediumExpo** est une plateforme web de centralisation et de gestion des devoirs destinée à **toute institution éducative** (universités, écoles, centres de formation) souhaitant structurer le suivi de ses évaluations. Elle permet de centraliser les retours d'évaluation, la gestion des devoirs et des groupes, et facilite la communication entre professeurs, attachés de classe et étudiants.

> 🎓 Initialement conçu pour l'ISM (Institut Supérieur de Management) de Dakar, le projet est pensé pour être adopté par n'importe quelle structure éducative grâce à son système multi-organisations.

---

## 📑 Sommaire

- [Intérêt du projet](#-intérêt-du-projet)
- [Rôles et fonctionnalités](#-rôles-et-fonctionnalités)
- [Architecture technique](#️-architecture-technique)
- [Modèle de données](#-modèle-de-données)
- [Installation et lancement](#-installation-et-lancement)
- [API REST](#-api-rest)
- [Structure du frontend](#-structure-du-frontend)
- [Tests](#-tests)
- [Notes techniques](#-notes-techniques)
- [Licence](#-licence)

---

## 🎯 Intérêt du projet

Dans un contexte éducatif, la gestion des devoirs, des restitutions et des notes est souvent fragmentée entre emails, fichiers partagés et échanges informels. **MediumExpo** résout ce problème en offrant :

- **Un système multi-organisations** : chaque institution crée son espace indépendant
- **Un espace centralisé** pour créer, distribuer et suivre les devoirs
- **Un système d'invitation** par email pour intégrer étudiants, professeurs et gestionnaires
- **Une gestion des groupes** avec liens de partage pour les devoirs collaboratifs
- **Un suivi des restitutions** avec téléversement de fichiers et liens
- **Un relevé de notes** complet avec filtres par classe, type et étudiant

---

## 👥 Rôles et fonctionnalités

### Administrateur
- Gérer les attachés de classe (ajout, modification, suspension)
- Gérer les classes et les assigner à un gestionnaire
- Gérer les professeurs (évaluateurs)

### Attaché de classe (Gestionnaire)
- Ajouter des étudiants à une classe
- Envoyer des liens d'invitation par email
- Créer des devoirs et des groupes, choisir les classes concernées
- Inviter des évaluateurs et leur attribuer ses classes
- Consulter les restitutions, avis et notes
- Voir le relevé de notes (noms, classes, groupes, notes)

### Professeur (Évaluateur)
- Consulter les devoirs assignés
- Consulter les groupes et étudiants d'un devoir
- Consulter les restitutions (groupe ou individuel)
- Attribuer des notes (groupe et individuel)
- Réinitialiser une note pour réactiver la modification étudiante
- Clôturer / rouvrir un devoir

### Étudiant
- Consulter ses devoirs et groupes
- Rejoindre une classe, un devoir ou un groupe via un lien d'invitation
- Téléverser des fichiers (PDF, etc.) et des liens dans un devoir
- Modifier sa restitution tant que le devoir n'est pas clôturé et qu'aucune note n'est attribuée
- Consulter ses propres notes (sans voir celles des autres)

---

## 🏗️ Architecture technique

Le projet est structuré en **monorepo** avec deux applications distinctes :

```
mediumExpo/
├── back/          → API REST Laravel (PHP)
├── front/         → Application SPA Angular (TypeScript)
├── description.txt
├── modelisation.mdj
└── README.md
```

### Backend — Laravel 12

| Technologie | Version |
|---|---|
| PHP | ≥ 8.2 |
| Laravel | 12.x |
| Authentification | JWT (`php-open-source-saver/jwt-auth`) |
| Base de données | MySQL (par défaut) |
| Tests | Pest v4 |

### Frontend — Angular 19

| Technologie | Version |
|---|---|
| Angular | 19.x |
| TypeScript | 5.6 |
| Styles | SCSS + CSS custom properties |
| Notifications | ngx-toastr 19 |
| HTTP | HttpClient + intercepteur JWT |
| Package manager | pnpm (recommandé) ou npm |

---

## 📦 Modèle de données

```
Organisation ──┬── Profil ──┬── Classe ──── MembreClasse
               │            ├── Devoir ──┬── ClasseDevoir
               │            │            ├── Groupe ──── MembreGroupe
               │            │            ├── Restitution ── Ressource
               │            │            └── Invitation ── SupplementInvitation
               │            └── EvaluateurClasse
               └── Classe
```

**15 modèles** : User, Organisation, Profil, Classe, MembreClasse, Devoir, ClasseDevoir, Groupe, MembreGroupe, Restitution, Ressource, Invitation, SupplementInvitation, EvaluateurClasse, Response.

Codes auto-générés : `ORG-XXXXXX`, `CL-XXXXXX`, `DV-XXXXXX`, `GR-XXXXXX`.

---

## 🚀 Installation et lancement

### Prérequis

- **PHP** ≥ 8.2 avec extensions `pdo_mysql`, `mbstring`, `openssl`, `tokenizer`, `xml`
- **Composer** (gestionnaire de dépendances PHP)
- **Node.js** ≥ 18 et **pnpm** (ou npm)
- **MySQL** ≥ 8.0 (ou MariaDB)
- **Git**

### 1. Cloner le projet

```bash
git clone https://github.com/<votre-utilisateur>/mediumExpo.git
cd mediumExpo
```

### 2. Configurer le backend

```bash
cd back

# Installer les dépendances PHP
composer install

# Copier et configurer l'environnement
cp .env.example .env

# Générer la clé d'application
php artisan key:generate

# Générer la clé secrète JWT
php artisan jwt:secret
```

Modifier le fichier `.env` avec vos paramètres de base de données :

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=mediumexpo
DB_USERNAME=root
DB_PASSWORD=votre_mot_de_passe
```

Ensuite, exécuter les migrations :

```bash
php artisan migrate

# Créer le lien symbolique pour le stockage des fichiers
php artisan storage:link
```

### 3. Configurer le frontend

```bash
cd ../front

# Installer les dépendances
pnpm install
# ou : npm install
```

### 4. Lancer les serveurs de développement

**Terminal 1 — Backend (port 8000) :**

```bash
cd back
php artisan serve
```

**Terminal 2 — Frontend (port 4200) :**

```bash
cd front
pnpm start
# ou : ng serve
```

L'application est accessible sur **http://localhost:4200**.

---

## 🔗 API REST

L'API est accessible sur `http://localhost:8000/api/`.

### Authentification

| Méthode | Endpoint | Description |
|---|---|---|
| `POST` | `/api/register` | Inscription |
| `POST` | `/api/login` | Connexion (retourne un token JWT) |
| `POST` | `/api/logout` | Déconnexion |
| `GET` | `/api/profile` | Profil de l'utilisateur connecté |

### Routes CRUD génériques

Chaque ressource dispose des routes suivantes :

| Méthode | Endpoint | Description |
|---|---|---|
| `POST` | `/api/{ressource}/create` | Créer |
| `PUT` | `/api/{ressource}/{id}/update` | Modifier |
| `GET` | `/api/{ressource}/{id}/get` | Obtenir par ID |
| `GET` | `/api/{ressource}/all` | Lister (paginé) |
| `GET` | `/api/{ressource}/all-list` | Lister (sans pagination) |
| `GET` | `/api/{ressource}/count-all` | Compter |
| `DELETE` | `/api/{ressource}/{id}/delete` | Supprimer |

**Ressources disponibles :** `classes`, `profils`, `devoirs`, `groupes`, `membre-groupes`, `restitutions`, `ressources`, `invitations`, `classe-devoirs`, `organisations`, `evaluateur-classes`, `membre-classes`, `supplement-invitations`.

### Routes spéciales

| Méthode | Endpoint | Description |
|---|---|---|
| `DELETE` | `/api/devoirs/{id}/detach-classe/{classeId}` | Retirer une classe d'un devoir |
| `POST` | `/api/invitations/{id}/accept` | Accepter une invitation |
| `POST` | `/api/invitations/{id}/decline` | Refuser une invitation |
| `GET` | `/api/organisations/all/user/{userId}` | Organisations d'un utilisateur |

---

## 📂 Structure du frontend

```
front/src/app/
├── core/                  → Auth, intercepteurs, guards, services de base
│   ├── auth/              → AuthService, AuthGuard, JwtInterceptor
│   └── coreService/       → CoreService<M> générique (CRUD)
├── models/                → Modèles TypeScript (14 fichiers)
├── services/              → Services Angular (16 fichiers, 1 par ressource)
├── environments/          → Configuration (dev / prod)
└── views/
    ├── components/        → Composants réutilisables (header, sidebar, etc.)
    ├── layouts/           → Layouts (auth, dashboard, role-dashboard)
    └── pages/             → Pages de l'application
        ├── authentication/    → Login, Register
        ├── landing/           → Page d'accueil
        ├── organisation/      → Gestion des organisations
        ├── classes/           → Gestion des classes
        ├── evaluateurs/       → Gestion des évaluateurs
        ├── gestionnaires/     → Gestion des gestionnaires
        ├── devoirs/           → Liste, création, détail des devoirs
        └── invitations/       → Formulaire d'invitation
```

---

## 🧪 Tests

### Backend

```bash
cd back
php artisan test
# ou : ./vendor/bin/pest
```

### Frontend

```bash
cd front
pnpm test
# ou : ng test
```

---

## 📝 Notes techniques

- **Authentification** : tokens JWT avec durée de vie de 60 minutes (configurable via `JWT_TTL` dans `.env`)
- **Fichiers uploadés** : stockés dans `storage/app/public/restitutions/`, accessibles via `/storage/restitutions/...`
- **CORS** : configuré pour accepter `http://localhost:4200` en développement
- **Architecture frontend** : composants Angular 19 standalone, injection via `inject()`, classe de base `MainComponent` fournissant les services communs (auth, router, notifications)
- **Mapping des rôles** : Backend `gestionaire` ↔ Frontend `GESTIONNAIRE`, Backend `evaluateur` ↔ Frontend `PROFESSEUR`, Backend `etudiant` ↔ Frontend `ETUDIANT`

---

## 📄 Licence

Projet académique open-source.
