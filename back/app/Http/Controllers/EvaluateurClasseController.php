<?php

namespace App\Http\Controllers;

use App\Models\evaluateur_classe;
use Illuminate\Http\Request;

class EvaluateurClasseController extends Controller
{
    /**
     * Assign an evaluator to a classe
     * POST /api/evaluateur-classes/create
     */
    public function create(Request $request)
    {
        try {
            $validated = $request->validate([
                'classe_id' => 'required|integer|exists:classes,id',
                'profil_id' => 'required|integer|exists:profils,id',
                'active' => 'nullable|boolean',
            ]);

            $evaluateurClasse = evaluateur_classe::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Évaluateur assigné à la classe avec succès',
                'data' => $evaluateurClasse,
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
                'message' => 'Erreur lors de l\'assignation',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update an evaluator assignment
     * PUT /api/evaluateur-classes/{id}/update
     */
    public function update(Request $request, $id)
    {
        try {
            $evaluateurClasse = evaluateur_classe::findOrFail($id);

            $validated = $request->validate([
                'classe_id' => 'sometimes|required|integer|exists:classes,id',
                'profil_id' => 'sometimes|required|integer|exists:profils,id',
                'active' => 'nullable|boolean',
            ]);

            $evaluateurClasse->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Évaluateur de classe mis à jour avec succès',
                'data' => $evaluateurClasse,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Évaluateur de classe non trouvé',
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
     * Get evaluateur classe by ID
     * GET /api/evaluateur-classes/{id}/get
     */
    public function getId($id)
    {
        try {
            $evaluateurClasse = evaluateur_classe::with(['classe', 'profil.user', 'profil.organisation'])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $evaluateurClasse,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Évaluateur de classe non trouvé',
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
     * Get all evaluateurs with pagination
     * GET /api/evaluateur-classes/all?page=1&size=10&sort=id,desc
     */
    public function getAll(Request $request)
    {
        try {
            $page = $request->get('page', 0);
            $size = $request->get('size', 10);
            $sort = $request->get('sort', 'id,desc');

            // Parse sort parameter
            [$sortField, $sortDirection] = explode(',', $sort);

            $query = evaluateur_classe::with(['classe', 'profil.user']);

            // Apply filters if provided
            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('classe_id')) {
                $query->where('classe_id', $request->get('classe_id'));
            }
            if ($request->has('profil_id')) {
                $query->where('profil_id', $request->get('profil_id'));
            }

            $total = $query->count();
            $evaluateurs = $query
                ->orderBy($sortField, $sortDirection)
                ->skip($page * $size)
                ->take($size)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $evaluateurs,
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
     * Get all evaluateurs without pagination
     * GET /api/evaluateur-classes/all-list
     */
    public function getAllList(Request $request)
    {
        try {
            $query = evaluateur_classe::with(['classe', 'profil.user']);

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('classe_id')) {
                $query->where('classe_id', $request->get('classe_id'));
            }

            $evaluateurs = $query->get();

            return response()->json([
                'success' => true,
                'data' => $evaluateurs,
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
     * Count all evaluateurs
     * GET /api/evaluateur-classes/count-all
     */
    public function countAll(Request $request)
    {
        try {
            $query = evaluateur_classe::query();

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('classe_id')) {
                $query->where('classe_id', $request->get('classe_id'));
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
     * Remove an evaluator from a classe
     * DELETE /api/evaluateur-classes/{id}/delete
     */
    public function delete($id)
    {
        try {
            $evaluateurClasse = evaluateur_classe::findOrFail($id);
            $evaluateurClasse->delete();

            return response()->json([
                'success' => true,
                'message' => 'Évaluateur retiré de la classe avec succès',
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Évaluateur de classe non trouvé',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
