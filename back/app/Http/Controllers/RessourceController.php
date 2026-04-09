<?php

namespace App\Http\Controllers;

use App\Models\Ressource;
use Illuminate\Http\Request;

class RessourceController extends Controller
{
    /**
     * Create a new ressource
     * POST /api/ressources/create
     */
    public function create(Request $request)
    {
        try {
            $validated = $request->validate([
                'url' => 'required|string|url',
                'type' => 'required|string',
                'devoir_id' => 'nullable|integer|exists:devoirs,id',
                'restitution_id' => 'nullable|integer|exists:restitutions,id',
                'active' => 'nullable|boolean',
            ]);

            $ressource = Ressource::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Ressource créée avec succès',
                'data' => $ressource,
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
     * Update a ressource
     * PUT /api/ressources/{id}/update
     */
    public function update(Request $request, $id)
    {
        try {
            $ressource = Ressource::findOrFail($id);

            $validated = $request->validate([
                'url' => 'sometimes|required|string|url',
                'type' => 'sometimes|required|string',
                'devoir_id' => 'nullable|integer|exists:devoirs,id',
                'restitution_id' => 'nullable|integer|exists:restitutions,id',
                'active' => 'nullable|boolean',
            ]);

            $ressource->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Ressource mise à jour avec succès',
                'data' => $ressource,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Ressource non trouvée',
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
     * Get ressource by ID
     * GET /api/ressources/{id}/get
     */
    public function getId($id)
    {
        try {
            $ressource = Ressource::with([
                'devoir',
                'restitution'
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $ressource,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Ressource non trouvée',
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
     * Get all ressources with pagination
     * GET /api/ressources/all?page=1&size=10&sort=id,desc
     */
    public function getAll(Request $request)
    {
        try {
            $page = $request->get('page', 0);
            $size = $request->get('size', 10);
            $sort = $request->get('sort', 'id,desc');

            // Parse sort parameter
            [$sortField, $sortDirection] = explode(',', $sort);

            $query = Ressource::with(['devoir', 'restitution']);

            // Apply filters if provided
            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('type')) {
                $query->where('type', $request->get('type'));
            }
            if ($request->has('devoir_id')) {
                $query->where('devoir_id', $request->get('devoir_id'));
            }
            if ($request->has('restitution_id')) {
                $query->where('restitution_id', $request->get('restitution_id'));
            }

            $total = $query->count();
            $ressources = $query
                ->orderBy($sortField, $sortDirection)
                ->skip($page * $size)
                ->take($size)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $ressources,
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
     * Get all ressources without pagination
     * GET /api/ressources/all-list
     */
    public function getAllList(Request $request)
    {
        try {
            $query = Ressource::with(['devoir', 'restitution']);

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('type')) {
                $query->where('type', $request->get('type'));
            }
            if ($request->has('devoir_id')) {
                $query->where('devoir_id', $request->get('devoir_id'));
            }
            if ($request->has('restitution_id')) {
                $query->where('restitution_id', $request->get('restitution_id'));
            }

            $ressources = $query->get();

            return response()->json([
                'success' => true,
                'data' => $ressources,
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
     * Count all ressources
     * GET /api/ressources/count-all
     */
    public function countAll(Request $request)
    {
        try {
            $query = Ressource::query();

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('type')) {
                $query->where('type', $request->get('type'));
            }
            if ($request->has('devoir_id')) {
                $query->where('devoir_id', $request->get('devoir_id'));
            }
            if ($request->has('restitution_id')) {
                $query->where('restitution_id', $request->get('restitution_id'));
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
     * Delete a ressource
     * DELETE /api/ressources/{id}/delete
     */
    public function delete($id)
    {
        try {
            $ressource = Ressource::findOrFail($id);
            $ressource->delete();

            return response()->json([
                'success' => true,
                'message' => 'Ressource supprimée avec succès',
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Ressource non trouvée',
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
