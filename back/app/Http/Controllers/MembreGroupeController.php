<?php

namespace App\Http\Controllers;

use App\Models\MembreGroupe;
use Illuminate\Http\Request;

class MembreGroupeController extends Controller
{
    /**
     * Create a new membre groupe
     * POST /api/membre-groupes/create
     */
    public function create(Request $request)
    {
        try {
            $validated = $request->validate([
                'groupe_id' => 'required|integer|exists:groupes,id',
                'profil_id' => 'required|integer|exists:profils,id',
                'active' => 'nullable|boolean',
                'date_adhesion' => 'required|date',
                'note' => 'nullable|numeric',
                'avis' => 'nullable|string',
            ]);

            $membreGroupe = MembreGroupe::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Membre du groupe créé avec succès',
                'data' => $membreGroupe,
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
     * Update a membre groupe
     * PUT /api/membre-groupes/{id}/update
     */
    public function update(Request $request, $id)
    {
        try {
            $membreGroupe = MembreGroupe::findOrFail($id);

            $validated = $request->validate([
                'groupe_id' => 'sometimes|required|integer|exists:groupes,id',
                'profil_id' => 'sometimes|required|integer|exists:profils,id',
                'active' => 'nullable|boolean',
                'date_adhesion' => 'sometimes|required|date',
                'note' => 'nullable|numeric',
                'avis' => 'nullable|string',
            ]);

            $membreGroupe->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Membre du groupe mis à jour avec succès',
                'data' => $membreGroupe,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Membre du groupe non trouvé',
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
     * Get membre groupe by ID
     * GET /api/membre-groupes/{id}/get
     */
    public function getId($id)
    {
        try {
            $membreGroupe = MembreGroupe::with([
                'groupe',
                'profil.user.profils'
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $membreGroupe,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Membre du groupe non trouvé',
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
     * Get all membre groupes with pagination
     * GET /api/membre-groupes/all?page=1&size=10&sort=id,desc
     */
    public function getAll(Request $request)
    {
        try {
            $page = $request->get('page', 0);
            $size = $request->get('size', 10);
            $sort = $request->get('sort', 'id,desc');

            // Parse sort parameter
            [$sortField, $sortDirection] = explode(',', $sort);

            $query = MembreGroupe::with(['groupe', 'profil']);

            // Apply filters if provided
            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('groupe_id')) {
                $query->where('groupe_id', $request->get('groupe_id'));
            }
            if ($request->has('profil_id')) {
                $query->where('profil_id', $request->get('profil_id'));
            }

            $total = $query->count();
            $membreGroupes = $query
                ->orderBy($sortField, $sortDirection)
                ->skip($page * $size)
                ->take($size)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $membreGroupes,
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
     * Get all membre groupes without pagination
     * GET /api/membre-groupes/all-list
     */
    public function getAllList(Request $request)
    {
        try {
            $query = MembreGroupe::with(['groupe', 'profil']);

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('groupe_id')) {
                $query->where('groupe_id', $request->get('groupe_id'));
            }
            if ($request->has('profil_id')) {
                $query->where('profil_id', $request->get('profil_id'));
            }

            $membreGroupes = $query->get();

            return response()->json([
                'success' => true,
                'data' => $membreGroupes,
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
     * Count all membre groupes
     * GET /api/membre-groupes/count-all
     */
    public function countAll(Request $request)
    {
        try {
            $query = MembreGroupe::query();

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('groupe_id')) {
                $query->where('groupe_id', $request->get('groupe_id'));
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
     * Delete a membre groupe
     * DELETE /api/membre-groupes/{id}/delete
     */
    public function delete($id)
    {
        try {
            $membreGroupe = MembreGroupe::findOrFail($id);
            $membreGroupe->delete();

            return response()->json([
                'success' => true,
                'message' => 'Membre du groupe supprimé avec succès',
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Membre du groupe non trouvé',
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
