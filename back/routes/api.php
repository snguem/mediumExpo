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
use App\Http\Controllers\SupplementInvitationController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/users/register', [AuthController::class, 'register']);
Route::post('/users/login', [AuthController::class, 'login']);

Route::middleware('auth:api')->group(function () {
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::post('/logout', [AuthController::class, 'logout']);
    // routes avances
    Route::get('/organisations/all/user/{userId}', [OrganisationController::class, 'getAllByUserId']);


    $registerCrudRoutes = function (string $prefix, string $controller) {
        Route::prefix($prefix)->controller($controller)->group(function () {
            Route::post('/create', 'create');
            Route::put('/{id}/update', 'update');
            Route::get('/{id}/get', 'getId');
            Route::get('/all', 'getAll');
            Route::get('/all-list', 'getAllList');
            Route::get('/count-all', 'countAll');
            Route::delete('/{id}/delete', 'delete');
        });
    };

    $registerCrudRoutes('classes', ClasseController::class);
    $registerCrudRoutes('profils', ProfilController::class);
    $registerCrudRoutes('devoirs', DevoirController::class);
    Route::delete('/devoirs/{id}/detach-classe/{classeId}', [DevoirController::class, 'detachClasse']);
    $registerCrudRoutes('groupes', GroupeController::class);
    $registerCrudRoutes('membre-groupes', MembreGroupeController::class);
    $registerCrudRoutes('restitutions', RestitutionController::class);
    $registerCrudRoutes('ressources', RessourceController::class);
    $registerCrudRoutes('invitations', InvitationController::class);
    Route::post('/invitations/{id}/accept', [InvitationController::class, 'accept']);
    Route::post('/invitations/{id}/decline', [InvitationController::class, 'decline']);
    $registerCrudRoutes('classe-devoirs', ClasseDevoirController::class);
    $registerCrudRoutes('organisations', OrganisationController::class);
    $registerCrudRoutes('evaluateur-classes', EvaluateurClasseController::class);
    $registerCrudRoutes('membre-classes', MembreClasseController::class);
    $registerCrudRoutes('supplement-invitations', SupplementInvitationController::class);
});
