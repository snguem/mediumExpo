<?php

namespace App\Http\Controllers;

use App\Models\ClasseDevoir;
use Illuminate\Http\Request;

class ClasseDevoirController extends Controller
{
    /**
     * Create a new classe devoir
     * POST /api/classe-devoirs/create
     */
    public function create(Request $request)
    {
        try {
            $validated = $request->validate([
                'classe_id' => 'required|integer|exists:classes,id',
                'devoir_id' => 'required|integer|exists:devoirs,id',
                'active' => 'nullable|boolean',
            ]);

            $classeDevoir = ClasseDevoir::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Classe devoir créé avec succès',
                'data' => $classeDevoir,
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
     * Update a classe devoir
     * PUT /api/classe-devoirs/{id}/update
     */
    public function update(Request $request, $id)
    {
        try {
            $classeDevoir = ClasseDevoir::findOrFail($id);

            $validated = $request->validate([
                'classe_id' => 'sometimes|required|integer|exists:classes,id',
                'devoir_id' => 'sometimes|required|integer|exists:devoirs,id',
                'active' => 'nullable|boolean',
            ]);

            $classeDevoir->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Classe devoir mise à jour avec succès',
                'data' => $classeDevoir,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Classe devoir non trouvé',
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
     * Get classe devoir by ID
     * GET /api/classe-devoirs/{id}/get
     */
    public function getId($id)
    {
        try {
            $classeDevoir = ClasseDevoir::with([
                'classe',
                'devoir'
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $classeDevoir,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Classe devoir non trouvé',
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
     * Get all classe devoirs with pagination
     * GET /api/classe-devoirs/all?page=1&size=10&sort=id,desc
     */
    public function getAll(Request $request)
    {
        try {
            $page = $request->get('page', 0);
            $size = $request->get('size', 10);
            $sort = $request->get('sort', 'id,desc');

            // Parse sort parameter
            [$sortField, $sortDirection] = explode(',', $sort);

            $query = ClasseDevoir::with(['classe', 'devoir']);

            // Apply filters if provided
            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('classe_id')) {
                $query->where('classe_id', $request->get('classe_id'));
            }
            if ($request->has('devoir_id')) {
                $query->where('devoir_id', $request->get('devoir_id'));
            }

            $total = $query->count();
            $classeDevoirs = $query
                ->orderBy($sortField, $sortDirection)
                ->skip($page * $size)
                ->take($size)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $classeDevoirs,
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
     * Get all classe devoirs without pagination
     * GET /api/classe-devoirs/all-list
     */
    public function getAllList(Request $request)
    {
        try {
            $query = ClasseDevoir::with(['classe', 'devoir']);

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('classe_id')) {
                $query->where('classe_id', $request->get('classe_id'));
            }
            if ($request->has('devoir_id')) {
                $query->where('devoir_id', $request->get('devoir_id'));
            }

            $classeDevoirs = $query->get();

            return response()->json([
                'success' => true,
                'data' => $classeDevoirs,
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
     * Count all classe devoirs
     * GET /api/classe-devoirs/count-all
     */
    public function countAll(Request $request)
    {
        try {
            $query = ClasseDevoir::query();

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('classe_id')) {
                $query->where('classe_id', $request->get('classe_id'));
            }
            if ($request->has('devoir_id')) {
                $query->where('devoir_id', $request->get('devoir_id'));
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
     * Delete a classe devoir
     * DELETE /api/classe-devoirs/{id}/delete
     */
    public function delete($id)
    {
        try {
            $classeDevoir = ClasseDevoir::findOrFail($id);
            $classeDevoir->delete();

            return response()->json([
                'success' => true,
                'message' => 'Classe devoir supprimé avec succès',
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Classe devoir non trouvé',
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
