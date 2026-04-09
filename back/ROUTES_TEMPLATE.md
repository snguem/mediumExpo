# Template des Routes API

Ce document contient un template pour ajouter les routes de tous les controllers CRUD dans le fichier `routes/api.php`.

## Ajouter à routes/api.php

```php
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ClasseController;
use App\Http\Controllers\ProfilController;
use App\Http\Controllers\DevoirController;
use App\Http\Controllers\GroupeController;
use App\Http\Controllers\MembreGroupeController;
use App\Http\Controllers\RestitutionController;
use App\Http\Controllers\RessourceController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\ClasseDevoirController;
use App\Http\Controllers\OrganisationController;
use App\Http\Controllers\EvaluateurClasseController;
use App\Http\Controllers\MembreClasseController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:api')->group(function () {
    // DEVOIRS Routes
    Route::prefix('devoirs')->controller(DevoirController::class)->group(function () {
        Route::post('/create', 'create');
        Route::put('/{id}/update', 'update');
        Route::get('/{id}/get', 'getId');
        Route::get('/all', 'getAll');
        Route::get('/all-list', 'getAllList');
        Route::get('/count-all', 'countAll');
        Route::delete('/{id}/delete', 'delete');
    });

    // GROUPES Routes
    Route::prefix('groupes')->controller(GroupeController::class)->group(function () {
        Route::post('/create', 'create');
        Route::put('/{id}/update', 'update');
        Route::get('/{id}/get', 'getId');
        Route::get('/all', 'getAll');
        Route::get('/all-list', 'getAllList');
        Route::get('/count-all', 'countAll');
        Route::delete('/{id}/delete', 'delete');
    });

    // MEMBRE GROUPES Routes
    Route::prefix('membre-groupes')->controller(MembreGroupeController::class)->group(function () {
        Route::post('/create', 'create');
        Route::put('/{id}/update', 'update');
        Route::get('/{id}/get', 'getId');
        Route::get('/all', 'getAll');
        Route::get('/all-list', 'getAllList');
        Route::get('/count-all', 'countAll');
        Route::delete('/{id}/delete', 'delete');
    });

    // RESTITUTIONS Routes
    Route::prefix('restitutions')->controller(RestitutionController::class)->group(function () {
        Route::post('/create', 'create');
        Route::put('/{id}/update', 'update');
        Route::get('/{id}/get', 'getId');
        Route::get('/all', 'getAll');
        Route::get('/all-list', 'getAllList');
        Route::get('/count-all', 'countAll');
        Route::delete('/{id}/delete', 'delete');
    });

    // RESSOURCES Routes
    Route::prefix('ressources')->controller(RessourceController::class)->group(function () {
        Route::post('/create', 'create');
        Route::put('/{id}/update', 'update');
        Route::get('/{id}/get', 'getId');
        Route::get('/all', 'getAll');
        Route::get('/all-list', 'getAllList');
        Route::get('/count-all', 'countAll');
        Route::delete('/{id}/delete', 'delete');
    });

    // INVITATIONS Routes
    Route::prefix('invitations')->controller(InvitationController::class)->group(function () {
        Route::post('/create', 'create');
        Route::put('/{id}/update', 'update');
        Route::get('/{id}/get', 'getId');
        Route::get('/all', 'getAll');
        Route::get('/all-list', 'getAllList');
        Route::get('/count-all', 'countAll');
        Route::delete('/{id}/delete', 'delete');
    });

    // CLASSE DEVOIRS Routes
    Route::prefix('classe-devoirs')->controller(ClasseDevoirController::class)->group(function () {
        Route::post('/create', 'create');
        Route::put('/{id}/update', 'update');
        Route::get('/{id}/get', 'getId');
        Route::get('/all', 'getAll');
        Route::get('/all-list', 'getAllList');
        Route::get('/count-all', 'countAll');
        Route::delete('/{id}/delete', 'delete');
    });
});
```

## Exemples d'Utilisation

### Créer un Devoir
```
POST /api/devoirs/create
Content-Type: application/json
Authorization: Bearer {token}

{
  "name": "Devoir de Mathématiques",
  "description": "Exercices sur les équations du second degré",
  "type": "exercice",
  "dateDebut": "2024-03-21",
  "dateFin": "2024-03-28",
  "profil_id": 1,
  "active": true
}
```

### Obtenir Tous les Devoirs
```
GET /api/devoirs/all?page=0&size=10&sort=id,desc&active=true
Authorization: Bearer {token}
```

### Obtenir un Devoir Spécifique
```
GET /api/devoirs/1/get
Authorization: Bearer {token}
```

### Mettre à Jour un Devoir
```
PUT /api/devoirs/1/update
Content-Type: application/json
Authorization: Bearer {token}

{
  "name": "Devoir de Mathématiques - Édition 2",
  "clos": false
}
```

### Compter les Devoirs
```
GET /api/devoirs/count-all?active=true
Authorization: Bearer {token}
```

### Supprimer un Devoir
```
DELETE /api/devoirs/1/delete
Authorization: Bearer {token}
```

## Notes Importantes

1. **Pagination**: Les paramètres `page` (0-indexed) et `size` permettent de gérer la pagination
2. **Tri**: Le paramètre `sort` utilise le format `field,direction` (ex: `id,desc`, `name,asc`)
3. **Filtres**: Chaque paramètre query supplémentaire est traité comme un filtre
4. **Authentification**: Tous les endpoints requièrent le middleware `auth:api` (JWT)
5. **Validations**: Les erreurs de validation retournent un code 422 avec les détails des erreurs
6. **Relations**: Tous les endpoints chargent les relations associées automatiquement

## Filtres Disponibles par Resource

### Devoirs
- `active`: boolean
- `clos`: boolean
- `name`: string (like search)
- `type`: string
- `profil_id`: integer

### Groupes
- `active`: boolean
- `name`: string (like search)
- `devoir_id`: integer

### Membre Groupes
- `active`: boolean
- `groupe_id`: integer
- `profil_id`: integer

### Restitutions
- `active`: boolean
- `groupe_id`: integer
- `membre_groupe_id`: integer

### Ressources
- `active`: boolean
- `type`: string
- `devoir_id`: integer
- `restitution_id`: integer

### Invitations
- `active`: boolean
- `confirmer`: boolean
- `type`: string
- `devoir_id`: integer
- `groupe_id`: integer
- `user_id`: integer

### Classe Devoirs
- `active`: boolean
- `classe_id`: integer
- `devoir_id`: integer
