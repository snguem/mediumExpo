<?php

namespace App\Http\Controllers;

use App\Models\Groupe;
use Illuminate\Http\Request;

class GroupeController extends Controller
{
    /**
     * Create a new groupe
     * POST /api/groupes/create
     */
    public function create(Request $request)
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'devoir_id' => 'required|integer|exists:devoirs,id',
                'active' => 'nullable|boolean',
                'note' => 'nullable|numeric',
                'avis' => 'nullable|string',
            ]);

            $groupe = Groupe::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Groupe créé avec succès',
                'data' => $groupe,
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
     * Update a groupe
     * PUT /api/groupes/{id}/update
     */
    public function update(Request $request, $id)
    {
        try {
            $groupe = Groupe::findOrFail($id);

            $validated = $request->validate([
                'name' => 'sometimes|required|string|max:255',
                'devoir_id' => 'sometimes|required|integer|exists:devoirs,id',
                'active' => 'nullable|boolean',
                'note' => 'nullable|numeric',
                'avis' => 'nullable|string',
            ]);

            $groupe->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Groupe mis à jour avec succès',
                'data' => $groupe,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Groupe non trouvé',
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
     * Get groupe by ID
     * GET /api/groupes/{id}/get
     */
    public function getId($id)
    {
        try {
            $groupe = Groupe::with([
                'devoir',
                'membreGroupes.profil.user',
                'restitutions'
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $groupe,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Groupe non trouvé',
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
     * Get all groupes with pagination
     * GET /api/groupes/all?page=1&size=10&sort=id,desc
     */
    public function getAll(Request $request)
    {
        try {
            $page = $request->get('page', 0);
            $size = $request->get('size', 10);
            $sort = $request->get('sort', 'id,desc');

            // Parse sort parameter
            [$sortField, $sortDirection] = explode(',', $sort);

            $query = Groupe::with(['devoir', 'membreGroupes']);

            // Apply filters if provided
            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('name')) {
                $query->where('name', 'like', '%' . $request->get('name') . '%');
            }
            if ($request->has('devoir_id')) {
                $query->where('devoir_id', $request->get('devoir_id'));
            }

            $total = $query->count();
            $groupes = $query
                ->orderBy($sortField, $sortDirection)
                ->skip($page * $size)
                ->take($size)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $groupes,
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
     * Get all groupes without pagination
     * GET /api/groupes/all-list
     */
    public function getAllList(Request $request)
    {
        try {
            $query = Groupe::with(['devoir', 'membreGroupes']);

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('devoir_id')) {
                $query->where('devoir_id', $request->get('devoir_id'));
            }

            $groupes = $query->get();

            return response()->json([
                'success' => true,
                'data' => $groupes,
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
     * Count all groupes
     * GET /api/groupes/count-all
     */
    public function countAll(Request $request)
    {
        try {
            $query = Groupe::query();

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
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
     * Delete a groupe
     * DELETE /api/groupes/{id}/delete
     */
    public function delete($id)
    {
        try {
            $groupe = Groupe::findOrFail($id);
            $groupe->delete();

            return response()->json([
                'success' => true,
                'message' => 'Groupe supprimé avec succès',
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Groupe non trouvé',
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
