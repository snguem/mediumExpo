<?php

namespace App\Http\Controllers;

use App\Models\MembreClasse;
use Illuminate\Http\Request;

class MembreClasseController extends Controller
{
    /**
     * Add a member to a classe
     * POST /api/membre-classes/create
     */
    public function create(Request $request)
    {
        try {
            $validated = $request->validate([
                'classe_id' => 'required|integer|exists:classes,id',
                'profil_id' => 'required|integer|exists:profils,id',
                'active' => 'nullable|boolean',
            ]);

            $membreClasse = MembreClasse::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Membre ajouté à la classe avec succès',
                'data' => $membreClasse,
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
                'message' => 'Erreur lors de l\'ajout',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update a classe member
     * PUT /api/membre-classes/{id}/update
     */
    public function update(Request $request, $id)
    {
        try {
            $membreClasse = MembreClasse::findOrFail($id);

            $validated = $request->validate([
                'classe_id' => 'sometimes|required|integer|exists:classes,id',
                'profil_id' => 'sometimes|required|integer|exists:profils,id',
                'active' => 'nullable|boolean',
            ]);

            $membreClasse->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Membre de classe mis à jour avec succès',
                'data' => $membreClasse,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Membre de classe non trouvé',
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
     * Get membre classe by ID
     * GET /api/membre-classes/{id}/get
     */
    public function getId($id)
    {
        try {
            $membreClasse = MembreClasse::with(['classe', 'profil.user', 'profil.organisation'])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $membreClasse,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Membre de classe non trouvé',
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
     * Get all classe members with pagination
     * GET /api/membre-classes/all?page=1&size=10&sort=id,desc
     */
    public function getAll(Request $request)
    {
        try {
            $page = $request->get('page', 0);
            $size = $request->get('size', 10);
            $sort = $request->get('sort', 'id,desc');

            // Parse sort parameter
            [$sortField, $sortDirection] = explode(',', $sort);

            $query = MembreClasse::with(['classe', 'profil.user']);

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
            $membres = $query
                ->orderBy($sortField, $sortDirection)
                ->skip($page * $size)
                ->take($size)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $membres,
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
     * Get all classe members without pagination
     * GET /api/membre-classes/all-list
     */
    public function getAllList(Request $request)
    {
        try {
            $query = MembreClasse::with(['classe', 'profil.user']);

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('classe_id')) {
                $query->where('classe_id', $request->get('classe_id'));
            }

            $membres = $query->get();

            return response()->json([
                'success' => true,
                'data' => $membres,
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
     * Count all classe members
     * GET /api/membre-classes/count-all
     */
    public function countAll(Request $request)
    {
        try {
            $query = MembreClasse::query();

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
     * Remove a member from a classe
     * DELETE /api/membre-classes/{id}/delete
     */
    public function delete($id)
    {
        try {
            $membreClasse = MembreClasse::findOrFail($id);
            $membreClasse->delete();

            return response()->json([
                'success' => true,
                'message' => 'Membre supprimé de la classe avec succès',
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Membre de classe non trouvé',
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
