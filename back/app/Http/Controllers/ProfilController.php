<?php

namespace App\Http\Controllers;

use App\Models\Profil;
use Illuminate\Http\Request;

class ProfilController extends Controller
{
    /**
     * Create a new profil
     * POST /api/profils/create
     */
    public function create(Request $request)
    {
        try {
            $validated = $request->validate([
                'user_id' => 'required|integer|exists:users,id',
                'organisation_id' => 'required|integer|exists:organisations,id',
                'role' => 'required|string|in:admin,gestionaire,etudiant,evaluateur,other',
                'active' => 'nullable|boolean',
            ]);

            $profil = Profil::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Profil créé avec succès',
                'data' => $profil,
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
     * Update a profil
     * PUT /api/profils/{id}/update
     */
    public function update(Request $request, $id)
    {
        try {
            $profil = Profil::findOrFail($id);

            $validated = $request->validate([
                'user_id' => 'sometimes|required|integer|exists:users,id',
                'organisation_id' => 'sometimes|required|integer|exists:organisations,id',
                'role' => 'sometimes|required|string|in:admin,gestionaire,etudiant,evaluateur,other',
                'active' => 'nullable|boolean',
            ]);

            $profil->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Profil mis à jour avec succès',
                'data' => $profil,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Profil non trouvé',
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
     * Get profil by ID
     * GET /api/profils/{id}/get
     */
    public function getId($id)
    {
        try {
            $profil = Profil::with([
                'user',
                'organisation',
                'classes',
                'membreClasses',
                'membreGroupes',
                'devoirs',
                'evaluateurClasses'
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $profil,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Profil non trouvé',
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
     * Get all profils with pagination
     * GET /api/profils/all?page=1&size=10&sort=id,desc
     */
    public function getAll(Request $request)
    {
        try {
            $page = $request->get('page', 0);
            $size = $request->get('size', 10);
            $sort = $request->get('sort', 'id,desc');

            // Parse sort parameter
            [$sortField, $sortDirection] = explode(',', $sort);

            $query = Profil::with(['user', 'organisation', 'evaluateurClasses']);

            // Apply filters if provided
            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('role')) {
                $query->where('role', $request->get('role'));
            }
            if ($request->has('organisation_id')) {
                $query->where('organisation_id', $request->get('organisation_id'));
            }
            if ($request->has('user_id')) {
                $query->where('user_id', $request->get('user_id'));
            }

            $total = $query->count();
            $profils = $query
                ->orderBy($sortField, $sortDirection)
                ->skip($page * $size)
                ->take($size)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $profils,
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
     * Get all profils without pagination
     * GET /api/profils/all-list
     */
    public function getAllList(Request $request)
    {
        try {
            $query = Profil::with(['user', 'organisation', 'evaluateurClasses']);

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('role')) {
                $query->where('role', $request->get('role'));
            }
            if ($request->has('organisation_id')) {
                $query->where('organisation_id', $request->get('organisation_id'));
            }

            $profils = $query->get();

            return response()->json([
                'success' => true,
                'data' => $profils,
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
     * Count all profils
     * GET /api/profils/count-all
     */
    public function countAll(Request $request)
    {
        try {
            $query = Profil::query();

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('role')) {
                $query->where('role', $request->get('role'));
            }
            if ($request->has('organisation_id')) {
                $query->where('organisation_id', $request->get('organisation_id'));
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
     * Delete a profil
     * DELETE /api/profils/{id}/delete
     */
    public function delete($id)
    {
        try {
            $profil = Profil::findOrFail($id);
            $profil->delete();

            return response()->json([
                'success' => true,
                'message' => 'Profil supprimé avec succès',
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Profil non trouvé',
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
