<?php

namespace App\Http\Controllers;

use App\Models\devoir;
use App\Models\classeDevoir;
use App\Models\membreClasse;
use App\Models\membreGroupe;
use App\Models\groupe;
use App\Models\restitution;
use Illuminate\Http\Request;

class DevoirController extends Controller
{
    /**
     * Create a new devoir
     * POST /api/devoirs/create
     */
    public function create(Request $request)
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'type' => 'required|string',
                'dateDebut' => 'required|date',
                'dateFin' => 'required|date|after_or_equal:dateDebut',
                'profil_id' => 'required|integer|exists:profils,id',
                'active' => 'nullable|boolean',
                'clos' => 'nullable|boolean',
            ]);

            $devoir = devoir::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Devoir créé avec succès',
                'data' => $devoir,
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update a devoir
     * PUT /api/devoirs/{id}/update
     */
    public function update(Request $request, $id)
    {
        try {
            $devoir = devoir::findOrFail($id);

            $validated = $request->validate([
                'name' => 'sometimes|required|string|max:255',
                'description' => 'nullable|string',
                'type' => 'sometimes|required|string',
                'dateDebut' => 'sometimes|required|date',
                'dateFin' => 'sometimes|required|date|after_or_equal:dateDebut',
                'profil_id' => 'sometimes|required|integer|exists:profils,id',
                'active' => 'nullable|boolean',
                'clos' => 'nullable|boolean',
            ]);

            $devoir->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Devoir mis à jour avec succès',
                'data' => $devoir,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Devoir non trouvé',
            ], 404);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get devoir by ID
     * GET /api/devoirs/{id}/get
     */
    public function getId($id)
    {
        try {
            $devoir = devoir::with([
                'evaluateur.user',
                'classDevoirs.classe.membreClasses.profil.user',
                'groupes.membreGroupes.profil.user',
                'groupes.restitutions.ressources',
                'groupes.restitutions.membreGroupe.profil.user',
                'restitutions.profil.user',
                'restitutions.membreGroupe.profil.user',
                'restitutions.groupe',
                'restitutions.ressources',
                'ressources',
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $devoir,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Devoir non trouvé',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get all devoirs with pagination
     * GET /api/devoirs/all?page=1&size=10&sort=id,desc
     */
    public function getAll(Request $request)
    {
        try {
            $page = $request->get('page', 0);
            $size = $request->get('size', 10);
            $sort = $request->get('sort', 'id,desc');

            // Parse sort parameter
            [$sortField, $sortDirection] = explode(',', $sort);

            $query = devoir::with(['evaluateur', 'classes', 'groupes']);

            // Apply filters if provided
            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('clos')) {
                $query->where('clos', $request->boolean('clos'));
            }
            if ($request->has('name')) {
                $query->where('name', 'like', '%' . $request->get('name') . '%');
            }
            if ($request->has('type')) {
                $query->where('type', $request->get('type'));
            }
            if ($request->has('profil_id')) {
                $query->where('profil_id', $request->get('profil_id'));
            }
            // Filter devoirs linked to classes where the given profil is an evaluateur
            // OR devoirs directly created by this evaluateur (profil_id)
            if ($request->has('evaluateur_profil_id')) {
                $evalProfilId = $request->get('evaluateur_profil_id');
                $query->where(function ($q) use ($evalProfilId) {
                    $q->where('profil_id', $evalProfilId)
                      ->orWhereHas('classDevoirs.classe.evaluateurClasses', function ($sub) use ($evalProfilId) {
                          $sub->where('profil_id', $evalProfilId);
                      });
                });
            }
            // Filter devoirs linked to classes where the given profil is a student member
            if ($request->has('membre_profil_id')) {
                $membreProfilId = $request->get('membre_profil_id');
                $query->whereHas('classDevoirs.classe.membreClasses', function ($sub) use ($membreProfilId) {
                    $sub->where('profil_id', $membreProfilId);
                });
            }
            // Filter devoirs linked to classes managed by this gestionnaire
            if ($request->has('gestionnaire_profil_id')) {
                $gestProfilId = $request->get('gestionnaire_profil_id');
                $query->whereHas('classDevoirs.classe', function ($sub) use ($gestProfilId) {
                    $sub->where('profil_id', $gestProfilId);
                });
            }

            $total = $query->count();
            $devoirs = $query
                ->orderBy($sortField, $sortDirection)
                ->skip($page * $size)
                ->take($size)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $devoirs,
                'pagination' => [
                    'page' => $page,
                    'size' => $size,
                    'total' => $total,
                ],
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get all devoirs without pagination
     * GET /api/devoirs/all-list
     */
    public function getAllList(Request $request)
    {
        try {
            $query = devoir::with(['evaluateur', 'classes', 'groupes']);

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('clos')) {
                $query->where('clos', $request->boolean('clos'));
            }
            if ($request->has('profil_id')) {
                $query->where('profil_id', $request->get('profil_id'));
            }
            if ($request->has('evaluateur_profil_id')) {
                $evalProfilId = $request->get('evaluateur_profil_id');
                $query->where(function ($q) use ($evalProfilId) {
                    $q->where('profil_id', $evalProfilId)
                      ->orWhereHas('classDevoirs.classe.evaluateurClasses', function ($sub) use ($evalProfilId) {
                          $sub->where('profil_id', $evalProfilId);
                      });
                });
            }
            if ($request->has('membre_profil_id')) {
                $membreProfilId = $request->get('membre_profil_id');
                $query->whereHas('classDevoirs.classe.membreClasses', function ($sub) use ($membreProfilId) {
                    $sub->where('profil_id', $membreProfilId);
                });
            }
            if ($request->has('gestionnaire_profil_id')) {
                $gestProfilId = $request->get('gestionnaire_profil_id');
                $query->whereHas('classDevoirs.classe', function ($sub) use ($gestProfilId) {
                    $sub->where('profil_id', $gestProfilId);
                });
            }

            $devoirs = $query->get();

            return response()->json([
                'success' => true,
                'data' => $devoirs,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Count all devoirs
     * GET /api/devoirs/count-all
     */
    public function countAll(Request $request)
    {
        try {
            $query = devoir::query();

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('clos')) {
                $query->where('clos', $request->boolean('clos'));
            }
            if ($request->has('profil_id')) {
                $query->where('profil_id', $request->get('profil_id'));
            }

            $count = $query->count();

            return response()->json([
                'success' => true,
                'count' => $count,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du comptage',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete a devoir
     * DELETE /api/devoirs/{id}/delete
     */
    public function delete($id)
    {
        try {
            $devoir = devoir::findOrFail($id);
            $devoir->delete();

            return response()->json([
                'success' => true,
                'message' => 'Devoir supprimé avec succès',
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Devoir non trouvé',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Detach a classe from a devoir with cascade deletion
     * DELETE /api/devoirs/{id}/detach-classe/{classeId}
     */
    public function detachClasse($id, $classeId)
    {
        try {
            $devoir = devoir::findOrFail($id);

            // Find the classe-devoir link
            $classeDevoir = classeDevoir::where('devoir_id', $id)
                ->where('classe_id', $classeId)
                ->first();

            if (!$classeDevoir) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cette classe n\'est pas liée à ce devoir',
                ], 404);
            }

            // Get all student profil_ids from this classe
            $studentProfilIds = membreClasse::where('classe_id', $classeId)
                ->pluck('profil_id')
                ->toArray();

            if (!empty($studentProfilIds)) {
                // Get all groupes of this devoir
                $groupeIds = groupe::where('devoir_id', $id)->pluck('id')->toArray();

                if (!empty($groupeIds)) {
                    // Get membre_groupes that belong to these students in these groupes
                    $membreGroupeIds = membreGroupe::whereIn('groupe_id', $groupeIds)
                        ->whereIn('profil_id', $studentProfilIds)
                        ->pluck('id')
                        ->toArray();

                    if (!empty($membreGroupeIds)) {
                        // Delete restitutions of these membre_groupes
                        restitution::whereIn('membre_groupe_id', $membreGroupeIds)->delete();
                        // Delete the membre_groupes
                        membreGroupe::whereIn('id', $membreGroupeIds)->delete();
                    }
                }
            }

            // Delete the classe-devoir link
            $classeDevoir->delete();

            // Reload devoir with relations
            $devoir = devoir::with([
                'evaluateur.user',
                'classDevoirs.classe.membreClasses.profil.user',
                'groupes.membreGroupes.profil.user',
                'groupes.restitutions.ressources',
                'groupes.restitutions.membreGroupe.profil.user',
                'ressources',
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'message' => 'Classe retirée avec succès',
                'data' => $devoir,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Devoir non trouvé',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du retrait de la classe',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
